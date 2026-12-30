import express from "express";
import bodyParser from "body-parser";
import env from "dotenv";
import session from "express-session";
import pg from "pg";


const app = express();
const port = 3000;
env.config();

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: true,
}));    

const db = new pg.Client({
 user: process.env.PG_USER,
host: process.env.PG_HOST,
database: process.env.PG_DATABASE,
password: process.env.PG_PASSWORD,
port: process.env.PG_PORT,
}) 

db.connect();
 


app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

let items = [

];

//read the data in database
app.get("/", async(req, res) => {
try {
    const result = await db.query("SELECT * FROM items ORDER BY id ASC");
    items = result.rows;
    console.log(items);
    res.render("index.ejs", {
      listTitle: "Today",
      listItems: items,
  });
}catch(err) {
  console.log(err)
}
});

//add data to database
app.post("/add", async (req, res) => {
  const item = req.body.newItem;
  //items.push({ title: item });
try{
    await db.query("INSERT INTO items (title) VALUES ($1)", 
      [item]
    );
  res.redirect("/");
  } catch (err) {
    console.log(err)
  } 
});


//update the data in the database
app.post("/edit", async (req, res) => {
  const item = req.body.updatedItemTitle;
  const id = req.body.updatedItemId;

  try{
      await db.query("UPDATE items SET id = ($1) WHERE title = $2 ", 
      [item, id]);
    res.redirect("/")
  } catch(err) {
    console.log(err)
  }
});


//delete data from database
app.post("/delete", async (req, res) => {
  const item = req.body.deleteItemId;
  try{
    await db.query ("DELETE FROM items WHERE id = $1", 
    [item]
  );
  res.redirect("/");
  }catch(err) {
    console.log(err);
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
