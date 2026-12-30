const { MongoClient } = require('mongodb');

// MongoDB connection string - update with your actual connection details
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/your-database-name';

// Sample scratch card data
const scratchCardsData = [
  {
    scratch_card_id: 'scratch_welcome_001',
    name: 'Welcome Bonus Card',
    description: 'Scratch to win a welcome bonus!',
    reward_type: 'coins',
    reward_value: 100,
    min_activity_points: 0,
    probability: 100,
    is_network_offer: true,
    partner_id: null,
    valid_days: 30,
    image_url: '/assets/cards/welcome.png',
    terms_url: '/terms/welcome',
    status: 'active',
    created_at: new Date('2025-10-17'),
    updated_at: new Date('2025-10-17')
  },
  {
    scratch_card_id: 'scratch_consult_002',
    name: 'Consultation Win Card',
    description: 'Reward for booking a consultation',
    reward_type: 'cash',
    reward_value: 50,
    min_activity_points: 10,
    probability: 60,
    is_network_offer: true,
    partner_id: null,
    valid_days: 15,
    image_url: '/assets/cards/consult.png',
    terms_url: '/terms/consult',
    status: 'active',
    created_at: new Date('2025-10-17'),
    updated_at: new Date('2025-10-17')
  },
  {
    scratch_card_id: 'scratch_referral_003',
    name: 'Referral Power Card',
    description: 'Reward for referring friends',
    reward_type: 'coins',
    reward_value: 200,
    min_activity_points: 20,
    probability: 40,
    is_network_offer: true,
    partner_id: null,
    valid_days: 30,
    image_url: '/assets/cards/referral.png',
    terms_url: '/terms/referral',
    status: 'active',
    created_at: new Date('2025-10-17'),
    updated_at: new Date('2025-10-17')
  },
  {
    scratch_card_id: 'scratch_partner_004',
    name: 'Fit Partner Deal Card',
    description: 'External fitness store offer',
    reward_type: 'partner_offer',
    reward_value: 0,
    min_activity_points: 5,
    probability: 25,
    is_network_offer: false,
    partner_id: '1',
    valid_days: 20,
    image_url: '/assets/cards/fitpartner.png',
    terms_url: '/terms/fitpartner',
    status: 'active',
    created_at: new Date('2025-10-17'),
    updated_at: new Date('2025-10-17')
  }
];

async function seedScratchCards() {
  const client = new MongoClient(MONGO_URI);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db();
    const collection = db.collection('scratchcards');
    
    // Clear existing data (optional)
    await collection.deleteMany({});
    console.log('Cleared existing scratch cards');
    
    // Insert new data
    const result = await collection.insertMany(scratchCardsData);
    console.log(`Inserted ${result.insertedCount} scratch cards`);
    
    // Verify the data
    const count = await collection.countDocuments();
    console.log(`Total scratch cards in database: ${count}`);
    
  } catch (error) {
    console.error('Error seeding scratch cards:', error);
  } finally {
    await client.close();
    console.log('Disconnected from MongoDB');
  }
}

// Run the seeder
seedScratchCards();
