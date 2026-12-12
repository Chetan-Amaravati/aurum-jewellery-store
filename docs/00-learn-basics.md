# Basics in simple words

## Big picture
React (what you see) → HTTP request with JSON → Controller → Service → Repository → MySQL, then back.
Think of a shop: React is the showroom, Controller the counter, Service the manager who applies rules, Repository the storekeeper, MySQL the locker.

## Java
- **Class** is a blueprint; **object** is one thing made from it.
- OOP: encapsulation (hide data), inheritance (reuse), polymorphism (one call, many behaviours), abstraction (show what, hide how).
- **Interface** lists methods a class must provide. **List** keeps order; **Map** holds key-value pairs.
- **Exception**: an error you can catch and handle.

## Spring Boot
- `@RestController` receives requests. `@Service` holds rules. `@Entity` is a table. A repository interface gives save/find/delete.
- **Dependency injection**: Spring creates objects and hands them to the class that needs them.
- `@Transactional`: all database steps succeed together or none do.

## SQL (practise these in Workbench)
```sql
SELECT name, price FROM products WHERE price < 50000 ORDER BY price;
SELECT c.name, COUNT(p.id) FROM categories c
  LEFT JOIN products p ON p.category_id = c.id GROUP BY c.name;
SELECT user_id, SUM(total_amount) FROM orders
  WHERE payment_status = 'PAID' GROUP BY user_id HAVING SUM(total_amount) > 10000;
```
Primary key identifies a row. Foreign key points to another table. INNER JOIN keeps matches only; LEFT JOIN keeps all left rows. WHERE filters rows; HAVING filters groups.

## React
```jsx
function Counter() {
  const [count, setCount] = useState(0);   // state: changing it redraws the screen
  return <button onClick={() => setCount(count + 1)}>Added {count}</button>;
}
```
Props are inputs from the parent. `useEffect` runs side work such as fetching data. Lists need a unique `key`.

## Web
GET reads, POST creates, PUT updates, DELETE removes.
200 OK, 201 created, 400 bad input, 401 not logged in, 403 not allowed, 404 not found, 500 server error.
**CORS**: the browser blocks calls to another origin unless the server allows it.

## Login (JWT)
Password is hashed with BCrypt. Login returns a signed token. React sends it on each request. The server checks the signature and role. The token is signed, not secret, so never put passwords in it.

## Payment
Server creates the Razorpay order → customer pays in popup → server verifies signature with the secret key → marks PAID.
