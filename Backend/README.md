Firstly you will install the DEPENDENCIES if you will not know the name soo see the package.json file and see the dependencies name
Create a .env file
Then Run the SERVER ( npm run dev )
Then run particular file so you will write a ( node server.js   or   node app.js   or   node src/jobs/worker.js   and soon)
You wil run Program directly soo Simply run this command  (  npm start  or   npm run dev  )


                    [POSTMAN SECTION]

Then yoou will go the Postman
Authentication:
To create a user or admin, send a POST request to http://localhost:4000/auth/register with JSON body containing name, email, password, and role (admin or user).
To login, send a POST request to http://localhost:4000/auth/login with email and password. You will receive a JWT token in response.
To get logged-in user info, send a GET request to http://localhost:4000/auth/me with header Authorization: Bearer <JWT_TOKEN>.

Products:
To list all products, send a GET request to http://localhost:4000/products.
To create a product (admin only), send a POST request to http://localhost:4000/products with product details in JSON body.
To get a single product by ID, send a GET request to http://localhost:4000/products/<product_id>.
To update a product (admin only), send a PUT request to http://localhost:4000/products/<product_id> with updated product details in JSON.
To delete a product (admin only), send a DELETE request to http://localhost:4000/products/<product_id>.

Orders:
To create an order (user only), send a POST request to http://localhost:4000/orders with JSON body containing the order items.
To see your orders, send a GET request to http://localhost:4000/orders/my with your JWT token.
To see a specific order by ID, send a GET request to http://localhost:4000/orders/<order_id>.
To update the status of an order (admin only), send a PUT request to http://localhost:4000/orders/<order_id>/status with status in JSON body.

System Info:
To check system info, large JSON data, and version, send a GET request to http://localhost:4000/system/info. This is public, no token required.

DELETE:
To check the DELETE goto postman and the URL is http://localhost:4000/api/auth/delete/ 
USERorADMINid and give the admin token  and guve the id no of user and  admin 

