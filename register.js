const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost/playground')
  .then(()=>console.log('connected'))
  .catch(err=>console.error('could not connect..'));

const fruits_schema=new mongoose.Schema({
  name:{
    type:String,
    required:true
  },
  review:{
    type:String,
    required:true
  },
  rating:{
    type:Number,
  }
});
const Fruit=mongoose.model('Fruit',fruits_schema);
async function run(){
  await Fruit.insertMany([
    {  name:'Apple',
      review:'Red and pretty eatable',
      rating:8 
    },
    {  name:'Banana',
      review:'Good with Pottasium',
      rating:7
    },
    {  name:'Mango',
      review:'King of fruits',
      rating:9
    }
  ]);
  const fruits=await Fruit.find();
  console.log(fruits);
}
run();