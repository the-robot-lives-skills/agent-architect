#!/bin/sh
# sections-check.sh — nrp-proposal m3/m4 gate verifier.
# Usage: sections-check.sh <doc_type> <proposal.md>
# Exits 0 only when every mandatory section heading for <doc_type> is present
# in <proposal.md> as a '^## <heading>' line. Missing sections are listed on stderr.
set -u

if [ $# -ne 2 ]; then
  echo "usage: sections-check.sh <proposal|sow|bid|rfp-response> <file>" >&2
  exit 2
fi

doc_type=$1
file=$2

[ -s "$file" ] || { echo "sections-check: file '$file' missing or empty" >&2; exit 2; }

case "$doc_type" in
  proposal|bid|rfp-response)
    sections='Executive summary
Understanding
Scope of work
Out of scope
Deliverables
Timeline
Investment
Assumptions
Change control
Next steps'
    ;;
  sow)
    sections='Background
Objectives
Scope of work
Out of scope
Deliverables
Milestone schedule
Acceptance process
Assumptions
Investment
Change control
Terms'
    ;;
  *)
    echo "sections-check: unknown doc_type '$doc_type' (proposal|sow|bid|rfp-response)" >&2
    exit 2
    ;;
esac

fail=0
oldIFS=$IFS
IFS='
'
for s in $sections; do
  if ! grep -q "^## $s" "$file"; then
    echo "sections-check: missing section: ## $s" >&2
    fail=1
  fi
done
IFS=$oldIFS

if [ "$fail" -ne 0 ]; then
  echo "sections-check: FAILED for $doc_type" >&2
  exit 1
fi
echo "sections-check: all mandatory sections present for $doc_type"
exit 0
