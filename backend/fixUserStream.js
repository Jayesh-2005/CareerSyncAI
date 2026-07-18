const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/careersyncai');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const fixUserStream = async () => {
  await connectDB();
  
  const User = require('./models/User');
  
  // Find all users with invalid stream values
  const validStreams = ['Science', 'Commerce', 'Arts', 'Computer Science', 'PCMCS', 'PCMBZ', 'PCBZCS', 'NON_SCIENCE'];
  
  const users = await User.find({});
  console.log(`Found ${users.length} users`);
  
  let fixedCount = 0;
  
  for (const user of users) {
    if (user.education12th && user.education12th.stream) {
      const currentStream = user.education12th.stream;
      if (!validStreams.includes(currentStream)) {
        console.log(`Fixing user ${user.email} with invalid stream: ${currentStream}`);
        
        // Map invalid streams to valid ones
        const streamMapping = {
          'Computer Science': 'PCMCS',
          'Science': 'Science',
          'Commerce': 'Commerce',
          'Arts': 'Arts'
        };
        
        user.education12th.stream = streamMapping[currentStream] || 'Science';
        await user.save({ validateBeforeSave: false });
        fixedCount++;
      }
    }
  }
  
  console.log(`Fixed ${fixedCount} users`);
  process.exit(0);
};

fixUserStream().catch(console.error);
