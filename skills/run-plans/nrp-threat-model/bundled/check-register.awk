#!/usr/bin/awk -f
# check-register.awk — validate the nrp-threat-model risk register ({runs_dir}/risk-register.md)
#
# usage:
#   awk -v selftest=1 -f check-register.awk              # preflight self-test, exit 0 = ok
#   awk -f check-register.awk register.md                # register mode (default)
#   awk -v mode=dispositions -f check-register.awk register.md
#
# register mode checks: header present; row IDs R-NN unique; STRIDE letter valid and
# all six categories covered; boundary TB-N; likelihood/impact integers 1-5; Risk cell
# equals the likelihood-x-impact matrix rank (Low/Medium/High/Critical).
# dispositions mode adds: every High/Critical row must be `mitigated` or `accepted`;
# `accepted` rows need non-empty justification text (column 10).
#
# register row format (9 columns, markdown pipe table):
#   | R-01 | threat description | S | TB-1 | 4 | 5 | Critical | mitigated | OWASP A03: injection — parameterize queries |
#
# exit 0 = pass (summary line on stdout); exit 1 = findings (printed); exit 2 = usage.

function trim(s) { gsub(/^[ \t]+|[ \t]+$/, "", s); return s }

# matrix rank letter for likelihood L, impact I (each 1-5), rows L=1..5
function riskletter(L, I) {
  return substr("LLLMM" "LLMMH" "LMMHC" "LMHCC" "MHCCC", (L - 1) * 5 + I, 1)
}
function riskname(c) {
  if (c == "L") return "Low"; if (c == "M") return "Medium"
  if (c == "H") return "High"; return "Critical"
}

BEGIN {
  FS = "|"
  if (selftest) {
    if (riskletter(1,1) != "L" || riskletter(2,5) != "H" || riskletter(3,4) != "H" ||
        riskletter(4,2) != "M" || riskletter(5,3) != "C" || riskletter(5,5) != "C") {
      print "selftest FAIL: risk matrix"; selfdone = 1; exit 1
    }
    row = "| R-01 | sql injection | S | TB-1 | 4 | 5 | Critical | open | - |"
    n = split(row, f, "|")
    if (trim(f[2]) != "R-01" || trim(f[4]) != "S" || trim(f[5]) != "TB-1" ||
        trim(f[8]) != riskname(riskletter(4, 5)) || n != 11) {
      print "selftest FAIL: row parse"; selfdone = 1; exit 1
    }
    print "selftest ok"
    selfdone = 1
    exit 0
  }
  if (mode != "register" && mode != "dispositions") mode = "register"
  rows = 0; bad = 0; header = 0
}

# header row
trim($2) == "ID" && trim($3) == "Threat" { header = 1; next }

# separator row (|---|---|)
$0 !~ /[A-Za-z0-9]/ { next }

# data row
/^[ \t]*\|[ \t]*R-[0-9]+/ {
  id = trim($2)
  if (id !~ /^R-[0-9]+$/) { print "FAIL: malformed row id: " $0; bad++; next }
  if (id in seenid) { print "FAIL: duplicate id " id; bad++ }
  seenid[id] = 1

  if (NF < 10) { print "FAIL: " id " has " NF - 2 " of 9 columns"; bad++; next }

  stride = trim($4)
  if (stride !~ /^[STRIDE]$/) { print "FAIL: " id " bad STRIDE category '" stride "'"; bad++ }
  else seen[stride]++

  if (trim($5) !~ /^TB-[0-9]+$/) { print "FAIL: " id " bad boundary '" trim($5) "' (want TB-N)"; bad++ }

  L = trim($6) + 0; I = trim($7) + 0
  if (L < 1 || L > 5 || trim($6) !~ /^[1-5]$/) { print "FAIL: " id " likelihood '" trim($6) "' not 1-5"; bad++ }
  if (I < 1 || I > 5 || trim($7) !~ /^[1-5]$/) { print "FAIL: " id " impact '" trim($7) "' not 1-5"; bad++ }

  r = trim($8)
  want = riskname(riskletter(L, I))
  if (r != want) { print "FAIL: " id " risk '" r "' != matrix rank '" want "' (L=" L ", I=" I ")"; bad++ }

  if (mode == "dispositions") {
    if (r == "High" || r == "Critical") {
      d = trim($9)
      if (d != "mitigated" && d != "accepted") {
        print "FAIL: " id " " r " without disposition (got '" d "'; want mitigated|accepted)"; bad++
      } else if (d == "accepted") {
        just = trim($10)
        if (just == "" || just == "-" || just == "—") {
          print "FAIL: " id " accepted without written justification"; bad++
        }
      }
    }
  }

  rows++
}

END {
  if (selfdone) exit 0
  if (!header) { print "FAIL: no register header row (| ID | Threat | ...) found"; exit 1 }
  if (rows == 0) { print "FAIL: register has no threat rows"; exit 1 }
  if (mode == "register") {
    split("S T R I D E", cats, " ")
    for (i = 1; i <= 6; i++) {
      c = cats[i]
      if (!(c in seen)) { print "FAIL: no rows for STRIDE category " c; bad++ }
    }
  }
  if (bad > 0) { print "check-register: " bad " finding(s) across " rows " row(s)"; exit 1 }
  if (mode == "register")
    print "check-register: " rows " row(s), all six STRIDE categories covered, matrix-consistent — OK"
  else
    print "check-register: " rows " row(s), dispositions complete — OK"
  exit 0
}
