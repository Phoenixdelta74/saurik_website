#!/bin/sh
# FEAT-007 stage 6 TC-04: re-run FEAT-005 (groups A-C) and FEAT-006 (incl. FEAT-003 r2-tc29-f003) stage 6 scripts on / of the default build (:4290).
# Sequential, CDP ports 9601-9699 with busy-port checks. Logs land next to each script.
cd "$(dirname "$0")"
export ORIGIN=http://127.0.0.1:4290 F005_ORIGIN=http://127.0.0.1:4290 PRE_ORIGIN=http://127.0.0.1:4291 OFF_ORIGIN=http://127.0.0.1:4290
for s in s1-collect.cjs s1-assert.cjs s3-links.cjs s4-a11y.cjs s5-motion.cjs s6-misc.cjs r2-tc20-24.cjs r2-tc21.cjs r2-tc22.cjs r2-tc29-f003.cjs r2-tc31-print.cjs tc21-hitarea.cjs; do
  echo "=== f006/$s"; (cd f006 && timeout 1500 node $s > run-${s%.cjs}.log 2>&1; echo "exit $?"; grep -c "^FAIL\|FAIL " run-${s%.cjs}.log)
done
(cd f006 && node r2-tc32-cmap.cjs "C:/Saurik/saurik_website/dist" > run-r2-tc32-cmap.log 2>&1; echo "=== f006/r2-tc32-cmap exit $?")
for g in groupA groupB groupC; do for s in $(ls f005/$g/*.cjs | grep -v "lib.cjs\|contrast.cjs\|api-harness.cjs\|probe.cjs"); do
  b=$(basename $s .cjs); echo "=== f005/$g/$b"; (cd f005/$g && F005_PORT_BASE=$([ $g = groupB ] && echo 9670 || echo 9685) timeout 1500 node $b.cjs > run-$b.log 2>&1; echo "exit $?"; grep -c "FAIL" run-$b.log)
done; done
echo DONE
