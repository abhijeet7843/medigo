import dotenv from 'dotenv'
import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import doctorModel from '../models/doctorModel.js'

dotenv.config({ path: '.env.local', override: true })
dotenv.config()

const doctorGroups = [
    {
        speciality: 'General physician',
        degree: 'MBBS, MD',
        fees: 500,
        doctors: ['Aarav Mehta', 'Rohan Kapoor', 'Isha Malhotra', 'Kabir Sharma']
    },
    {
        speciality: 'Gynecologist',
        degree: 'MBBS, MS (OBGYN)',
        fees: 700,
        doctors: ['Ananya Gupta', 'Meera Bansal', 'Nisha Verma', 'Riya Khanna']
    },
    {
        speciality: 'Dermatologist',
        degree: 'MBBS, MD (Dermatology)',
        fees: 650,
        doctors: ['Sanya Arora', 'Vikram Sethi', 'Neha Chawla', 'Arjun Bedi']
    },
    {
        speciality: 'Pediatricians',
        degree: 'MBBS, MD (Pediatrics)',
        fees: 600,
        doctors: ['Priya Nanda', 'Karan Khurana', 'Simran Kaur', 'Dev Malhotra']
    },
    {
        speciality: 'Neurologist',
        degree: 'MBBS, DM (Neurology)',
        fees: 900,
        doctors: ['Aditya Jain', 'Kavya Singh', 'Manav Suri', 'Tanya Bhatia']
    },
    {
        speciality: 'Gastroenterologist',
        degree: 'MBBS, DM (Gastroenterology)',
        fees: 800,
        doctors: ['Siddharth Rao', 'Aditi Goel', 'Yash Oberoi', 'Ira Sehgal']
    }
]

const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-')

const doctorPortraits = [
    'photo-1612349317150-e413f6a5b16d', 'photo-1622253692010-333f2da6031d',
    'photo-1551601651-2a8555f1a136', 'photo-1659353888906-adb3e0041693',
    'photo-1582750433449-648ed127bb54', 'photo-1637059824899-a441006a6875',
    'photo-1612349316228-5942a9b489c2', 'photo-1571772996211-2f02c9727629',
    'photo-1642975967602-653d378f3b5b', 'photo-1612531386530-97286d97c2d2',
    'photo-1659353886868-753b0c5c5772', 'photo-1730597842283-943c7986ee2c',
    'photo-1612523138351-4643808db8f3', 'photo-1622253694242-abeb37a33e97',
    'photo-1538108149393-fbbd81895907', 'photo-1584982751601-97dcc096659c',
    'photo-1594824476967-48c8b964273f', 'photo-1605684954998-685c79d4207f',
    'photo-1618498082410-b4aa22193b38', 'photo-1651008376811-b90baee60c1f',
    'photo-1624727828489-a1e03b79bba8', 'photo-1584515933487-779824d29309',
    'photo-1576091160399-112ba8d25d1d', 'photo-1579684385127-1ef15d508118'
].map((photoId) => `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=600&h=600&q=85`)

const seedDoctors = async () => {
    if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI is not configured')
    }

    await mongoose.connect(process.env.MONGODB_URI)
    const password = await bcrypt.hash('DemoDoctor@123', 10)
    let created = 0
    let existing = 0

    for (const [groupIndex, group] of doctorGroups.entries()) {
        for (const [index, name] of group.doctors.entries()) {
            const email = `${slugify(name)}@medigo-demo.com`
            const image = doctorPortraits[groupIndex * group.doctors.length + index]
            const result = await doctorModel.updateOne(
                { email },
                {
                    $set: { image },
                    $setOnInsert: {
                        name: `Dr. ${name}`,
                        email,
                        password,
                        speciality: group.speciality,
                        degree: group.degree,
                        experience: `${index + 3} Years`,
                        about: `Dr. ${name} is a MediGo demo doctor providing compassionate, patient-focused ${group.speciality.toLowerCase()} care.`,
                        available: true,
                        fees: group.fees,
                        slots_booked: {},
                        address: { line1: 'Delhi Technological University', line2: 'Delhi, India' },
                        date: Date.now()
                    }
                },
                { upsert: true }
            )

            if (result.upsertedCount) created += 1
            else existing += 1
        }
    }

    console.log(`Doctor seed complete: ${created} created, ${existing} already present.`)
}

seedDoctors()
    .catch((error) => {
        console.error('Doctor seed failed:', error.message)
        process.exitCode = 1
    })
    .finally(async () => {
        await mongoose.disconnect()
    })
