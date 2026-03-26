const path=require('path');
const express=require('express');
const app=new express();
app.use(express.urlencoded({extended:true}));
app.use(express.json());
const bcrypt=require('bcrypt');
const multer = require('multer');
const User=require(__dirname+'/register.js');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const storage=multer.diskStorage({
  destination:(req,file,cb)=>{
    cb(null,'uploads');
  },
  filename:(req,file,cb)=>{
    const uniqueName=Date.now()+path.extname(file.originalname);
    cb(null,uniqueName);
  }
});

const upload=multer({storage:storage});

app.get('/',(req,res)=>{
  res.sendFile(path.join(__dirname,'login.html'));
});

app.post('/',async (req,res)=>{
  try{
  const {name,password}=req.body;
  const user=await User.findOne({name});
  
  if(!user){
    return res.send(`<h1 style="color:blue;">..User does not exist..</h1>`);
  }
  const match=await bcrypt.compare(password,user.password);

  if(!match){
    return res.send(`<h1 style="color:red;"> Wrong Password</h1>`);
  }
  
  let imageHTML;
  if(user.image){
    imageHTML=`<img src="/uploads/${user.image}" alt=Image style="width:200px;height:auto;">`;
  }
  else {
    imageHTML=`<p>no image found.</p>`;
  }

  res.send(`
    <h1 style="color:blue"> Welcome ${user.name}</h1>
    ${imageHTML}
    `);
  }

  catch(err){
    console.log("Error",err);
  }
});

app.get('/login',async (req,res)=>{
  res.send(`<h1> You are logged in </h1>`)
  const users = await User.find();
  console.log(users);
});

app.get('/List',(req,res)=>{
  User.find()
    .then(users=>{
      const format=users.map(user=>({
        name:user.name,
        email:user.email,
        contact:user.contact
    }));

    res.status(200).json(format);
    })
    
    .catch(err=>{
      console.log("Error");
    });
  });

app.get('/delete',(req,res)=>{
  res.sendFile(path.join(__dirname,'delete.html'))
});

app.post('/delete',async (req,res)=>{
  const{name,password}=req.body;
  try{
    const user=await User.findOne({name});
    if(!user){
      return res.send(`<h2 style="color:red"> User Already exists </h2>`);
    }

    const isMatch=await bcrypt.compare(password,user.password);
    if(!isMatch){
      return res.send(`<h1 style="color:red">Wrong password</h1>`);
    }

    await User.deleteOne({_id:user._id});
    res.send("User deleted successfully");
  }
  catch(err){
    console.log("Error in deletion");
  }
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname,'index.html'));
});

app.post('/register',upload.single('profileImage'), async (req, res) => {

  const { name, password, email, contact } = req.body;

  try{
    const existing_user=await User.findOne({name});

    if(existing_user){
      return res.send("<h2> User already in DB </h2>");
    }

    const hashedPassword=await bcrypt.hash(password,5);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      contact,
      image: req.file ? req.file.filename : null
    });

    await newUser.save();

    res.send(`<h1 style ="color:blue;"> New user is now registered</h1>`);

  }

  catch(err){
      console.log("Registration Error",err);
  }
});

app.listen(3000,()=>console.log('listening on 3000...'));