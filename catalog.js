/* ============ EDIT HERE: products, prices & delivery charges ============
   This one file is used by BOTH the website and the order server.
   Change a price here and the shop page and the order total both update.
   image: "" thakle demo chhobi dekhabe. Nijer photo-r link dile seta dekhabe. */
var PRODUCTS=[
  {name:"Rose Chikankari Kurti",cat:"Kurti",price:1850,old:2200,color:"#c97b8e",img:""},
  {name:"Emerald Cotton Kurti",cat:"Kurti",price:1450,old:0,color:"#2f6b57",img:""},
  {name:"Ivory Embroidered Kurti",cat:"Kurti",price:2250,old:2600,color:"#d9c7a8",img:""},
  {name:"Midnight Festive Kurti",cat:"Kurti",price:2650,old:0,color:"#2c2a5a",img:""},
  {name:"Chiffon Hijab – Blush",cat:"Hijab",price:550,old:700,color:"#e2a9b4",img:""},
  {name:"Satin Silk Hijab – Plum",cat:"Hijab",price:750,old:0,color:"#6b1f3a",img:""},
  {name:"Jersey Hijab – Sand",cat:"Hijab",price:450,old:0,color:"#c9b18c",img:""},
  {name:"Printed Georgette Hijab",cat:"Hijab",price:650,old:800,color:"#5f8a8b",img:""},
  {name:"Pearl Hijab Pin Set",cat:"Accessories",price:350,old:0,color:"#b8893f",img:""},
  {name:"Cotton Inner Cap (3 pcs)",cat:"Accessories",price:420,old:0,color:"#a78a95",img:""}
];
/* Delivery charge ar payment number. free = ei taka-r upore delivery free */
var SHIP={dhaka:80,outside:130,free:3000,bkash:"01700-000000",nagad:"01700-000000"};
/* ============ EDIT SHESH ============ */
if(typeof module!=="undefined"&&module.exports){module.exports={PRODUCTS:PRODUCTS,SHIP:SHIP};}
