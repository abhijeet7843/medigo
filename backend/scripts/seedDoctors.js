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

const seedDoctors = async () => {
    if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI is not configured')
    }

    await mongoose.connect(process.env.MONGODB_URI)
    const password = await bcrypt.hash('DemoDoctor@123', 10)
    let created = 0
    let existing = 0

    for (const group of doctorGroups) {
        for (const [index, name] of group.doctors.entries()) {
            const email = `${slugify(name)}@medigo-demo.com`
            const result = await doctorModel.updateOne(
                { email },
                {
                    $setOnInsert: {
                        name: `Dr. ${name}`,
                        email,
                        password,
                        image: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=5f6fff&backgroundType=solid`,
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
