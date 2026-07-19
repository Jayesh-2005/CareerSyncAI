const User = require('../models/User');
const { hashPassword } = require('../utils/hash');

const seedAdmin = async () => {
  try {
    const adminEmail = 'careersyncai@gmail.com';
    const adminPassword = 'careersyncai';

    const hashedPassword = await hashPassword(adminPassword);

    // Update or create main admin account
    let admin = await User.findOne({ email: adminEmail }).select('+password');
    if (admin) {
      admin.password = hashedPassword;
      admin.role = 'admin';
      admin.name = 'CareerSyncAI Admin';
      admin.isActive = true;
      admin.registrationCompleted = true;
      admin.profileCompletion = 100;
      await admin.save({ validateBeforeSave: false });
      console.log('✅ Admin user updated successfully:', adminEmail);
    } else {
      await User.create({
        name: 'CareerSyncAI Admin',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        isActive: true,
        registrationCompleted: true,
        profileCompletion: 100,
      });
      console.log('✅ Admin user created successfully:', adminEmail);
    }

    // Also update typo variant if exists
    let typoAdmin = await User.findOne({ email: 'carrersyncai@gmail.com' }).select('+password');
    if (typoAdmin) {
      typoAdmin.password = hashedPassword;
      typoAdmin.role = 'admin';
      await typoAdmin.save({ validateBeforeSave: false });
    }
  } catch (error) {
    console.error('❌ Error seeding admin user:', error.message);
  }
};

module.exports = seedAdmin;
