const path=require('path');
const express=require('express');
const app=new express();
app.use(express.urlencoded({extended:true}));
app.use(express.json());
app.use('/uploads',express.static(path.join(__dirname,'uploads')));
const mysql = require('mysql2');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'SAMYAK',
  password: 'samyak007',
  database: 'samyak'
});
app.get('/exam.css',(req,res)=>{
  res.sendFile(path.join(__dirname,"exam.css"));
});
app.get('/' ,(req,res)=>{
  res.sendFile(path.join(__dirname,"Exam.html"));
});

app.post('/',(req,res)=>{
  const{name,email,password}=req.body;
  console.log('recieved',name,email,password);
  let sql="insert into users(name,email,password) values(?,?,?)";
  connection.query(sql,[name,email,password],(err,results)=>{
    if(err) throw err;
    console.log("Updated Successfully");
    res.sendFile(path.join(__dirname,'2ndpage.html'));
  });
});

app.listen(3000,()=>console.log("Listening on port 3000"));