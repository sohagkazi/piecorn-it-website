#!/bin/bash
# Run as the domain owner in cPanel. Argument: the ID of a dedicated cPanel RSA key.
# Keep this script, ACME state and keys outside the public web root.
set -euo pipefail
umask 077
export PATH="/usr/local/cpanel/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
domain=piecornit.com
state="$HOME/piecorn-https"
www="$HOME/public_html"
[[ $1 =~ ^[a-fA-F0-9_]+$ ]] || exit 64
key="$HOME/ssl/keys/$1.key"
mkdir -p "$state"
cd "$state"
exec 9>renew.lock
if command -v flock >/dev/null; then flock -n 9 || exit 0; fi
status() { echo "$(date -u '+%F %T UTC') $*" >>status.txt; }
trap 'status "Error on line $LINENO. See private diagnostic log."' ERR
[[ -r "$key" && -d "$www" ]] || { status 'Check key ID and domain web root'; exit 1; }
exec >diagnostic.log 2>&1
status 'Started'
# Run the pinned upstream client only after verifying its complete file.
checksum=b605e8d65db2002d4c54d1f065d67c3317b7758cf1fe2ebb61bbefc5635d2c7b
if [[ ! -f acme.sh ]]; then
  curl --fail --silent --show-error --max-time 45 --retry 2 \
    https://raw.githubusercontent.com/acmesh-official/acme.sh/3.1.8/acme.sh -o acme.download
  echo "$checksum  acme.download" | sha256sum -c -
  mv acme.download acme.sh
fi
echo "$checksum  acme.sh" | sha256sum -c -
chmod 700 acme.sh
cert="$state/$domain/$domain.cer"
chain="$state/$domain/ca.cer"
client=("$state/acme.sh" --home "$state" --server letsencrypt)
result=0
if [[ ! -s "$cert" ]]; then
  # The cPanel key never leaves its original location. Only the CSR goes to the CA.
  cat >csr.cnf <<'EOF'
[req]
prompt = no
distinguished_name = dn
req_extensions = names
[dn]
CN = piecornit.com
[names]
subjectAltName = DNS:piecornit.com,DNS:www.piecornit.com
EOF
  openssl req -new -sha256 -key "$key" -config csr.cnf -out request.csr
  status 'Requesting both names from Lets Encrypt'
  "${client[@]}" --signcsr --csr "$state/request.csr" --webroot "$www" || result=$?
else
  "${client[@]}" --renew -d "$domain" || result=$?
fi
if [[ "$result" != 0 && "$result" != 2 ]] || [[ ! -s "$cert" || ! -s "$chain" ]]; then
  status "Certificate not ready (client exit $result)"
  exit 1
fi
openssl x509 -in "$cert" -noout -checkend 0
openssl x509 -in "$cert" -noout -text | grep -F 'DNS:piecornit.com, DNS:www.piecornit.com' >/dev/null
cmp <(openssl x509 -in "$cert" -noout -pubkey) <(openssl pkey -in "$key" -pubout)
status "Valid certificate: $(openssl x509 -in "$cert" -noout -enddate)"
fingerprint=$(openssl x509 -in "$cert" -noout -fingerprint -sha256)
if [[ -s installed && "$(cat installed)" = "$fingerprint" ]]; then
  status 'No installation required'
  exit 0
fi
# A manually installed certificate also counts. Do not reinstall it every day.
cp "$cert" latest-certificate.txt
if served=$(openssl s_client -connect "$domain:443" -servername "$domain" </dev/null 2>/dev/null |
    openssl x509 -noout -fingerprint -sha256) && [[ "$served" = "$fingerprint" ]]; then
  echo "$fingerprint" >installed
  status 'Matching certificate already live'
  exit 0
fi
if ! command -v uapi >/dev/null || [[ ! -x /usr/local/cpanel/cpanel ]]; then
  status 'New certificate ready. Use cPanel Installation with latest-certificate.txt.'
  exit 1
fi
# cPanel matches the existing key. No secret is passed in command arguments.
encode_pem() { sed -e 's/+/%2B/g' -e 's|/|%2F|g' -e 's/=/%3D/g' -e 's/ /%20/g' -e 's/$/%0A/' "$1" | tr -d '\n'; }
uapi --output=json SSL install_ssl domain="$domain" cert="$(encode_pem "$cert")" cabundle="$(encode_pem "$chain")" >install.json
if grep -Eq '"status"[[:space:]]*:[[:space:]]*1([,}]|[[:space:]])' install.json; then
  echo "$fingerprint" >installed
  status 'Certificate installed by cPanel'
else
  status 'Installation requires attention. Check the cPanel result.'
  exit 1
fi
