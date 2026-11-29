# PeakMotion — E-commerce Website

Built with HTML, CSS, Bootstrap 5, JavaScript and jQuery. No server or database needed.

## How to run
Open `index.html` in a browser (Chrome, Edge, Firefox). An internet connection is needed
for Bootstrap, jQuery, icons, the font and the product photos (loaded from CDNs / Unsplash).

## Pages
| File | What it does |
|---|---|
| index.html | Home: hero, categories, product tabs, offers, reviews, sale countdown |
| shop.html | All products: search, category / gender / price / rating / sale filters, sorting, grid or list view, pagination |
| product.html?id=1 | Product details: image gallery with zoom, colour & size, quantity, add to cart, buy now, reviews, related items |
| cart.html | Cart: change quantity, remove, save for later, coupons, free-shipping progress, totals |
| checkout.html | Contact, address, shipping method, payment (card / UPI / cash on delivery) with form validation |
| order-success.html | Order confirmation and printable receipt |
| wishlist.html | Saved products, move to cart |
| account.html | Sign up / sign in and order history |

## Files
- `assets/js/data.js` — products, categories and coupon codes. **Edit this to change products.**
- `assets/js/app.js` — header, footer, cart, wishlist, mini cart, quick view, toasts
- `assets/js/pages.js` — logic for each page
- `assets/css/style.css` — all styling

## Demo coupon codes
PEAK10 (10% off) · SAVE20 ($20 off over $100) · FREESHIP

## Important
Cart, wishlist, accounts and orders are stored in the browser (localStorage). This is a working
front end, not a live shop: no real payments are taken and logins are not secure. To sell for real,
connect it to a backend (e.g. Node/PHP + database) and a payment gateway (Razorpay, Stripe, PayPal).
