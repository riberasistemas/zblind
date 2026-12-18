#!/bin/bash
# Pregunta a cada nodo de la lista del bot (src/render.js, NODES) en qué bloque va y qué versión lleva.
# Uso: bash scripts/comprobar-nodos.sh
cd "$(dirname "$0")/.."
TMP=$(mktemp -d); printf '\x00\x00\x00\x00\x00' > "$TMP/e"
RED=$(curl -s -m 10 -A Mozilla/5.0 https://mainnet.zcashexplorer.app/api/v1/blockchain-info | python3 -c "import json,sys;print(json.load(sys.stdin)['blocks'])" 2>/dev/null)
echo "Red: bloque $RED"
for h in $(grep -o "\['[a-z0-9.-]*:[0-9]*'" src/render.js | tr -d "['"); do
  curl -s -m 8 --http2 -o "$TMP/o" -X POST -H "content-type: application/grpc" -H "te: trailers" --data-binary @"$TMP/e" "https://$h/cash.z.wallet.sdk.rpc.CompactTxStreamer/GetLightdInfo"
  python3 - "$TMP/o" "$h" "$RED" <<'PY'
import sys
b=open(sys.argv[1],'rb').read()[5:];i=0;r={}
def rv(b,i):
  x=s=0
  while True:
    c=b[i];i+=1;x|=(c&0x7f)<<s;s+=7
    if c<0x80:return x,i
try:
  while i<len(b):
    k,i=rv(b,i);f,w=k>>3,k&7
    if w==0: v,i=rv(b,i);r[f]=v
    elif w==2: l,i=rv(b,i);r[f]=b[i:i+l];i+=l
    else: break
except Exception: pass
h=r.get(7); red=int(sys.argv[3] or 0)
estado='CAÍDO' if not h else ('al día' if red and abs(red-h)<=10 else f'va {red-h} bloques por detrás')
print(f"{sys.argv[2]:45} {estado:10} {h or '':>8} {(r.get(1) or b'').decode()}")
PY
done
rm -rf "$TMP"
