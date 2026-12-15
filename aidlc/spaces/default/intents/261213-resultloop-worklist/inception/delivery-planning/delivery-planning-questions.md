# Delivery Planning — Questions

This stage turns the 9 units into a build plan. The plan is a sequence of **Bolts**: a Bolt is one build pass over a piece of the work, ending in something that runs and can be shown. It also says who builds each Bolt, what could hold the team up, and why the order is what it is. It is the last planning document before Construction; no code is written here.

Fixed already: the first Bolt is the **walking skeleton** (the thinnest slice that runs end to end: load a small file in the app, store it, see open items), run locally first (team practices).

## Q1. Who is in the pod, and how many build days are left?

The brief allows two weeks in total, including this planning.

A. Three people: one front end, two back end; about 8 working days left for building and the demo
B. Two people: one front end, one back end; about 8 working days left
X. Other (please give names or roles and the number of build days)

[Answer]: B

## Q2. After the walking skeleton, what should be built first?

A. **Value first:** the worklist rules and screens (U3, U6) next, so the ranked list with reasons can be shown early; import details and marking follow
B. **Risk first:** the parts most likely to go wrong next (AWS deployment U9 and the import rules U2), then the worklist
C. **Mix:** worklist rules and screens first (value), with AWS deployment started in parallel straight after the skeleton (risk), so the demo environment is ready well before the end
X. Other (please specify)

[Answer]: C

## Q3. Should the order be scored with a formal model?

WSJF ("weighted shortest job first") scores each piece as (value + urgency + risk reduction) ÷ size and builds the highest score first.

A. No formal scoring; record the reasoning in plain words
B. Yes, score each Bolt with WSJF and show the table
X. Other (please specify)

[Answer]: B

## Q4. How big is one Bolt?

A. One unit per Bolt (9 Bolts), so each back-end and front-end person always has a clear next piece
B. Pair each back-end unit with its screen unit in one Bolt (for example U3 + U6), so each Bolt ends in something the coordinator can see
X. Other (please specify)

[Answer]: B

## Q5. What outside things could hold the team up?

Tick all that apply, or add your own. For each, I'll record who owns it, which Bolt it blocks, and the fallback.

A. Access to the team AWS account and the GitHub-to-AWS (OIDC) role
B. Creating the back-end repository and its CI
C. Instructor sign-off or review dates during the two weeks
D. Nothing outside the team
X. Other (please specify)

[Answer]: D

## Q6. What worries you most about this build?

A. Running out of time before the demo
B. The ranking rules being wrong or hard to test
C. AWS deployment not working on demo day
D. Front end and back end not matching (API contract drift)
X. Other (please specify)

[Answer]: B

---

## Consolidated Summary Confirmation

What I will plan from:

1. **Two people:** one front end, one back end; about 8 working days left for building and the demo.
2. **Order:** the walking skeleton first; then value (worklist rules and screens) with AWS deployment started in parallel straight after the skeleton, so the demo environment is ready well before the end.
3. **WSJF scoring:** each Bolt after the skeleton is scored as (value + urgency + risk reduction) ÷ size, and the table is shown.
4. **Bolts pair a back-end unit with its screens**, so each Bolt ends in something the coordinator can see: B1 U1 walking skeleton; U3 + U6 worklist; U2 + U5 import; U4 + U7 marking and ledger; U9 AWS on its own; U8 demo data and acceptance last. Inside a paired Bolt, the back-end person builds the service unit and the front-end person the screen unit, against the agreed API contract.
5. **No outside dependencies:** the AWS account, the back-end repository and reviews are all within the team.
6. **Biggest worry: the ranking rules being wrong or hard to test.** The plan tackles it early: the worklist Bolt comes right after the skeleton, and the worked scores from the mockups become its first tests.

Does this all look correct before I generate the artifact?

[Answer]: Looks correct
