# Interview preparation
## 60-second project pitch
"I built Aurum, a jewellery store with Gold, Silver and Diamond segments. The frontend is React, the backend is Spring Boot REST APIs, and data is in MySQL. Customers can search, add to cart and wishlist, pay in Razorpay test mode and see order history. Admins manage products, images, orders and reports. Login uses JWT with two roles. I used an AI agent to speed up coding, and I reviewed and tested each feature."
(Remove anything that is not working.)

## 5-minute demo order
Home → category → filter → product → cart → pay → order history → log in as admin → change that order's status → add a product → show tables in Workbench.
Practise twice. Keep both servers running and a screen recording as backup.

## Project questions
1. Why Spring Boot? Quick setup, built-in server, strong security and database support.
2. How does login work? BCrypt check, then a signed JWT sent with each request.
3. How is admin protected? The backend checks the ADMIN role. Hiding buttons is not security.
4. Why DTOs? Control what goes in and out; never leak password hashes.
5. How is payment secure? Amount calculated and signature verified on the server.
6. Why soft delete? Old orders still refer to the product.
7. How do filters work? Query parameters become a database query with paging.
8. Two people buy the last item? Needs a transaction with a conditional stock update or locking. (Check what your code really does.)
9. What would you improve? Webhooks, address table, cloud image storage, tests, forgot password.
10. Did AI write this? "I used it as a pair-programmer. I planned the tasks, reviewed, tested and fixed. Let me walk you through a flow." Then do it.
11. A bug you fixed? Write a REAL one from today: ______

## Basics to answer aloud
- ArrayList vs LinkedList? Fast index access vs cheap insert/remove at known ends.
- == vs equals()? Same object vs same content.
- DELETE vs TRUNCATE vs DROP? Some rows; all rows; the whole table.
- State vs props? Own changing data vs inputs from parent.
- What is an index? Speeds up searching, costs space and slower writes.

## HR questions
- Team handling: give one true college or project example: situation, what you did, result.
- Client coordination: "I listen, repeat the requirement back, confirm in writing, and report progress early."
- A client changes requirements late? Understand why, explain the time impact, agree on priority.
- Why us? "Live projects in the same stack I just built with."
- Questions to ask them: What will the intern work on in the first month? How is code reviewed?

## If you do not know an answer
"I'm not sure. My understanding is ___, and I would check it by ___."

## My notes (3 lines per feature)
-
