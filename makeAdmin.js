require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const makeAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to DB.');
    
    // Find Rahul Gurjar or just the first user
    const user = await User.findOneAndUpdate(
      { email: 'rahulgurjar824582@gmail.com' }, // Try specific email if known, else we'll update by name
      { role: 'admin' },
      { new: true }
    );
    
    if (!user) {
      // If email doesn't match, just update the first user we find
      const anyUser = await User.findOneAndUpdate({}, { role: 'admin' }, { new: true });
      console.log('Updated user:', anyUser.email, 'to admin.');
    } else {
      console.log('Updated user:', user.email, 'to admin.');
    }

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

makeAdmin();
