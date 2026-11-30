#!/usr/bin/env bash
# Move the site from its github.io preview onto the production domain in src/site.config.ts.
#
#   tools/launch.sh --check   report where the domain points today; changes nothing
#   tools/launch.sh           attach the domain to this repo, rebuild for it, wait and verify
#   tools/launch.sh --undo    detach the domain again (the github.io preview comes back)
#
# Two steps happen outside this script, by whoever holds those logins:
#   BEFORE  the GitHub account serving the domain today removes it from its repository
#           (Settings → Pages → Custom domain → Remove). GitHub allows a domain on one site only.
#   AFTER   at the DNS host, the www CNAME is changed to <owner>.github.io. The apex A records
#           already point at GitHub Pages; mail (MX) records are not touched.
#
# What "launch" changes in the build: the Pages workflow passes the host it deploys to, and on
# the production domain the pages drop noindex and robots.txt names the sitemap. Nothing to edit.
# Needs `gh` logged in as an admin of the repository.
set -euo pipefail
cd "$(cd "$(dirname "$0")/.." && pwd)"

mode="${1:-launch}"
domain=$(sed -n 's|^const url = "https\{0,1\}://\([^"/]*\)".*|\1|p' src/site.config.ts)
slug=$(git remote get-url origin | sed -E 's|.*github\.com[:/]||; s|\.git$||')
owner="${slug%%/*}"
[ -n "$domain" ] && [ -n "$slug" ] || { echo "Could not read the domain or the repository"; exit 1; }
PAGES_IPS="185.199.108.153 185.199.109.153 185.199.110.153 185.199.111.153"

ours() { # is the site on the domain this one? The sitemap only exists here.
  curl -fsS -m 15 "https://$domain/sitemap.xml" 2>/dev/null | grep -q "<loc>https://$domain/</loc>"
}
state() {
  local apex www cname ok=yes ip
  apex=$(dig +short A "$domain" | sort | tr '\n' ' ')
  www=$(dig +short CNAME "www.$domain" | sed 's/\.$//')
  cname=$(gh api "repos/$slug/pages" -q '.cname // "none"' 2>/dev/null || echo "unknown")
  for ip in $apex; do case " $PAGES_IPS " in *" $ip "*) ;; *) ok=no ;; esac; done
  [ -n "$apex" ] || ok=no
  echo "Domain            $domain"
  echo "Apex A records    ${apex:-none}  (GitHub Pages: $ok)"
  echo "www CNAME         ${www:-none}  (wanted: $owner.github.io)"
  echo "This repo's domain  $cname"
  if ours; then echo "Serving           this site"; else echo "Serving           another site (or nothing yet)"; fi
}

case "$mode" in
  --check) state; exit 0 ;;
  --undo)
    echo '{"cname":null}' | gh api -X PUT "repos/$slug/pages" --input - >/dev/null
    gh workflow run pages.yml --ref main
    echo "Domain detached and a rebuild started. Preview: https://$owner.github.io/${slug#*/}/"
    exit 0 ;;
  launch) ;;
  *) echo "Usage: tools/launch.sh [--check|--undo]"; exit 1 ;;
esac

state; echo
[ -z "$(git status --porcelain)" ] || { echo "Uncommitted changes: commit and push first, the launch builds what is on main."; exit 1; }
git fetch -q origin && [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] || { echo "Local main and origin/main differ: push first."; exit 1; }
read -r -p "Attach $domain to $slug and take the site live? Type the domain to continue: " answer
[ "$answer" = "$domain" ] || { echo "Stopped, nothing changed."; exit 1; }

if ! out=$(echo "{\"cname\":\"$domain\"}" | gh api -X PUT "repos/$slug/pages" --input - 2>&1); then
  echo "GitHub refused the domain:"; echo "$out" | sed 's/^/  /'
  echo "If it says the domain is taken, the other account has not removed it yet (the BEFORE step)."
  exit 1
fi
echo "Domain attached. Rebuilding for it…"
gh workflow run pages.yml --ref main
sleep 8
run=$(gh run list --workflow pages.yml --limit 1 --json databaseId -q '.[0].databaseId')
gh run watch "$run" --exit-status >/dev/null || { echo "The deploy failed: gh run view $run --log-failed"; exit 1; }

echo "Deployed. Waiting for $domain to serve it…"
for _ in $(seq 1 40); do ours && break; sleep 15; done
ours || { echo "Not answering as this site yet. If DNS or the certificate is still settling, run tools/launch.sh --check in a few minutes."; exit 1; }

fail=0
for u in $(curl -fsS "https://$domain/sitemap.xml" | sed -n 's|.*<loc>\(.*\)</loc>.*|\1|p'); do
  code=$(curl -s -o /dev/null -m 20 -w '%{http_code}' "$u"); echo "  $code  $u"; [ "$code" = 200 ] || fail=1
done
curl -fsS "https://$domain/" | grep -q 'name="robots" content="noindex' && { echo "  The home page still carries noindex"; fail=1; }
curl -fsS "https://$domain/robots.txt" | grep -q '^Sitemap:' || { echo "  robots.txt does not name the sitemap"; fail=1; }

# HTTPS can only be enforced once GitHub has issued the certificate
for _ in $(seq 1 20); do
  if echo '{"https_enforced":true}' | gh api -X PUT "repos/$slug/pages" --input - >/dev/null 2>&1; then https=on; break; fi
  sleep 30
done
echo "Enforce HTTPS: ${https:-not yet, the certificate is still being issued; tick it later in Settings → Pages}"
echo; state
[ "$fail" = 0 ] && echo "Live: https://$domain/" || { echo "Live, with the problems listed above."; exit 1; }
