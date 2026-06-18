require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const makeAllAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to DB.');
    
    const result = await User.updateMany({}, { role: 'admin' });
    console.log(`Updated ${result.modifiedCount} users to admin.`);

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

makeAllAdmin();
