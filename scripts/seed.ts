import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'

const DEFAULT_AVATAR = (seed: string, bg: string) =>
  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}&backgroundColor=${bg}`

const DOCTOR_AVATAR = (seed: string) =>
  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4,c0aede,d1f4e3,ffd5dc,ffdfbf`

async function main() {
  console.log('🌱 Seeding database...')

  await db.activityLog.deleteMany()
  await db.notification.deleteMany()
  await db.review.deleteMany()
  await db.priorityRequest.deleteMany()
  await db.message.deleteMany()
  await db.prescription.deleteMany()
  await db.notificationPreference.deleteMany()
  await db.appointment.deleteMany()
  await db.doctorAvailability.deleteMany()
  await db.doctorUnavailableDate.deleteMany()
  await db.doctorService.deleteMany()
  await db.service.deleteMany()
  await db.doctor.deleteMany()
  await db.patient.deleteMany()
  await db.user.deleteMany()

  const adminPass = await bcrypt.hash('admin123', 10)
  const admin = await db.user.create({
    data: {
      email: 'admin@medicare.com',
      passwordHash: adminPass,
      firstName: 'Sarah',
      lastName: 'Admin',
      role: 'ADMIN',
      phone: '+1 555 0000',
      avatarUrl: DEFAULT_AVATAR('Sarah Admin', 'ffd5dc'),
    },
  })
  console.log('  ✓ Admin:', admin.email)

  const servicesData = [
    { name: 'General Physician', slug: 'general-physician', description: 'Comprehensive primary care for everyday health concerns, preventive checkups, and chronic disease management.', icon: '🩺', durationMinutes: 30, consultationType: 'both', category: 'general' },
    { name: 'Cardiology', slug: 'cardiology', description: 'Diagnosis and treatment of heart conditions, ECG, echocardiography, and cardiac wellness programs.', icon: '❤️', durationMinutes: 45, consultationType: 'both', category: 'specialist' },
    { name: 'Neurology', slug: 'neurology', description: 'Expert care for neurological disorders including migraines, epilepsy, and stroke recovery.', icon: '🧠', durationMinutes: 45, consultationType: 'both', category: 'specialist' },
    { name: 'Pediatrics', slug: 'pediatrics', description: 'Child-focused healthcare from newborns to teens — vaccinations, growth tracking, and illness care.', icon: '👶', durationMinutes: 30, consultationType: 'both', category: 'specialist' },
    { name: 'Orthopedics', slug: 'orthopedics', description: 'Bone, joint, and musculoskeletal care including fracture treatment and joint pain management.', icon: '🦴', durationMinutes: 40, consultationType: 'clinic', category: 'specialist' },
    { name: 'Dermatology', slug: 'dermatology', description: 'Skin, hair, and nail care — acne, eczema, cosmetic consultations, and skin cancer screening.', icon: '✨', durationMinutes: 30, consultationType: 'both', category: 'specialist' },
    { name: 'ENT', slug: 'ent', description: 'Ear, nose, and throat specialists for sinus issues, hearing problems, and throat conditions.', icon: '👂', durationMinutes: 30, consultationType: 'clinic', category: 'specialist' },
    { name: 'Gynecology', slug: 'gynecology', description: "Women's health, prenatal care, reproductive health, and routine screenings.", icon: '🌸', durationMinutes: 40, consultationType: 'both', category: 'specialist' },
    { name: 'Dental Care', slug: 'dental-care', description: 'Complete dental services — cleanings, fillings, root canals, and cosmetic dentistry.', icon: '🦷', durationMinutes: 45, consultationType: 'clinic', category: 'specialist' },
    { name: 'Emergency Care', slug: 'emergency-care', description: '24/7 urgent medical attention for critical conditions and trauma.', icon: '🚑', durationMinutes: 60, consultationType: 'clinic', category: 'emergency' },
  ]
  const services = []
  for (const s of servicesData) {
    const svc = await db.service.create({ data: s })
    services.push(svc)
  }
  console.log(`  ✓ ${services.length} services`)

  const doctorsData = [
    { firstName: 'James', lastName: 'Carter', specialty: 'Cardiology', qualifications: ['MD - Johns Hopkins', 'FACC - Cardiology'], expertise: ['Interventional Cardiology', 'Heart Failure', 'ECG Interpretation'], experienceYears: 15, languages: ['English', 'Spanish'], bio: 'Dr. James Carter is a board-certified cardiologist with over 15 years of experience treating complex heart conditions. He pioneered minimally invasive cardiac procedures at Central Hospital.', clinicAddress: 'Central Heart Institute, 123 Medical Ave, New York, NY', consultationFee: 250, rating: 4.9, totalPatients: 1240, totalReviews: 312 },
    { firstName: 'Emily', lastName: 'Rodriguez', specialty: 'Pediatrics', qualifications: ['MD - Stanford', 'FAAP - Pediatrics'], expertise: ['Newborn Care', 'Vaccinations', 'Child Development'], experienceYears: 12, languages: ['English', 'Spanish', 'Portuguese'], bio: 'Dr. Emily Rodriguez is a compassionate pediatrician dedicated to providing gentle, comprehensive care for children from infancy through adolescence.', clinicAddress: 'Sunshine Childrens Clinic, 456 Oak Street, Boston, MA', consultationFee: 180, rating: 4.8, totalPatients: 980, totalReviews: 256 },
    { firstName: 'Michael', lastName: 'Chen', specialty: 'Neurology', qualifications: ['MD - Harvard', 'PhD Neuroscience'], expertise: ['Stroke Management', 'Epilepsy', 'Movement Disorders'], experienceYears: 18, languages: ['English', 'Mandarin'], bio: 'Dr. Michael Chen specializes in complex neurological disorders and has published over 50 research papers on stroke recovery protocols.', clinicAddress: 'NeuroCare Center, 789 Brain Blvd, San Francisco, CA', consultationFee: 320, rating: 4.9, totalPatients: 720, totalReviews: 198 },
    { firstName: 'Sophia', lastName: 'Bennett', specialty: 'Dermatology', qualifications: ['MD - Yale', 'FAAD Dermatology'], expertise: ['Acne Treatment', 'Skin Cancer Screening', 'Cosmetic Dermatology'], experienceYears: 10, languages: ['English', 'French'], bio: 'Dr. Sophia Bennett blends medical and cosmetic dermatology to help patients achieve healthy, radiant skin at every age.', clinicAddress: 'Radiance Skin Clinic, 321 Beauty Lane, Miami, FL', consultationFee: 200, rating: 4.7, totalPatients: 1540, totalReviews: 420 },
    { firstName: 'David', lastName: 'Okafor', specialty: 'Orthopedics', qualifications: ['MD - UCLA', 'FACS Orthopedic Surgery'], expertise: ['Sports Medicine', 'Joint Replacement', 'Fracture Care'], experienceYears: 20, languages: ['English', 'Igbo'], bio: 'Dr. David Okafor is a leading orthopedic surgeon who has restored mobility for thousands of patients through advanced surgical techniques.', clinicAddress: 'ActiveLife Orthopedics, 654 Spine Street, Chicago, IL', consultationFee: 280, rating: 4.8, totalPatients: 1100, totalReviews: 287 },
    { firstName: 'Aisha', lastName: 'Patel', specialty: 'Gynecology', qualifications: ['MD - Columbia', 'FACOG'], expertise: ['Prenatal Care', 'Reproductive Health', 'Minimally Invasive Surgery'], experienceYears: 14, languages: ['English', 'Hindi', 'Gujarati'], bio: 'Dr. Aisha Patel provides compassionate womens health services with a focus on preventive care and patient education.', clinicAddress: 'Womens Wellness Center, 987 Health Plaza, Houston, TX', consultationFee: 230, rating: 4.9, totalPatients: 870, totalReviews: 234 },
    { firstName: 'Robert', lastName: 'Kim', specialty: 'General Physician', qualifications: ['MD - Duke'], expertise: ['Preventive Care', 'Chronic Disease Management', 'Annual Physicals'], experienceYears: 8, languages: ['English', 'Korean'], bio: 'Dr. Robert Kim believes in building long-term relationships with patients to deliver personalized primary care.', clinicAddress: 'Family First Clinic, 147 Care Court, Seattle, WA', consultationFee: 120, rating: 4.6, totalPatients: 2100, totalReviews: 512 },
    { firstName: 'Isabella', lastName: 'Rossi', specialty: 'Dental Care', qualifications: ['DDS - NYU', 'MS Periodontics'], expertise: ['Cosmetic Dentistry', 'Root Canals', 'Implants'], experienceYears: 11, languages: ['English', 'Italian'], bio: 'Dr. Isabella Rossi combines artistry with precision to deliver beautiful, healthy smiles for patients of all ages.', clinicAddress: 'Bright Smile Dental, 258 Pearl Avenue, Denver, CO', consultationFee: 150, rating: 4.7, totalPatients: 1320, totalReviews: 345 },
  ]

  const workingHours = JSON.stringify({
    mon: { start: '09:00', end: '17:00' },
    tue: { start: '09:00', end: '17:00' },
    wed: { start: '09:00', end: '17:00' },
    thu: { start: '09:00', end: '17:00' },
    fri: { start: '09:00', end: '15:00' },
    sat: { start: '10:00', end: '14:00' },
    sun: null,
  })

  const doctorPass = await bcrypt.hash('doctor123', 10)
  const createdDoctors = []
  for (const d of doctorsData) {
    const u = await db.user.create({
      data: {
        email: `${d.firstName.toLowerCase()}.${d.lastName.toLowerCase()}@medicare.com`,
        passwordHash: doctorPass,
        firstName: d.firstName,
        lastName: d.lastName,
        role: 'DOCTOR',
        phone: `+1 555 ${String(1000 + createdDoctors.length).padStart(4, '0')}`,
        avatarUrl: DOCTOR_AVATAR(`${d.firstName} ${d.lastName}`),
      },
    })
    const doc = await db.doctor.create({
      data: {
        userId: u.id,
        specialty: d.specialty,
        qualifications: JSON.stringify(d.qualifications),
        expertise: JSON.stringify(d.expertise),
        experienceYears: d.experienceYears,
        languages: JSON.stringify(d.languages),
        bio: d.bio,
        clinicAddress: d.clinicAddress,
        consultationFee: d.consultationFee,
        rating: d.rating,
        totalPatients: d.totalPatients,
        totalReviews: d.totalReviews,
        active: true,
        workingHours,
        certificateUrls: JSON.stringify([]),
      },
    })
    const svcMatch = services.find((s) => s.name === d.specialty) || services[0]
    await db.doctorService.create({ data: { doctorId: doc.id, serviceId: svcMatch.id } })
    if (d.specialty !== 'General Physician') {
      const genSvc = services.find((s) => s.name === 'General Physician')!
      await db.doctorService.create({ data: { doctorId: doc.id, serviceId: genSvc.id } })
    }
    createdDoctors.push({ ...doc, user: u, specialty: d.specialty })
  }
  console.log(`  ✓ ${createdDoctors.length} doctors`)

  const patientPass = await bcrypt.hash('patient123', 10)
  const patientsData = [
    { firstName: 'John', lastName: 'Smith', email: 'john.smith@email.com', gender: 'male', age: 34, address: '123 Main St, NYC', bloodGroup: 'O+', emergencyContact: '+1 555 1111', medicalNotes: 'Mild hypertension' },
    { firstName: 'Maria', lastName: 'Garcia', email: 'maria.garcia@email.com', gender: 'female', age: 28, address: '456 Park Ave, LA', bloodGroup: 'A+', emergencyContact: '+1 555 2222', medicalNotes: '' },
    { firstName: 'Liam', lastName: 'Johnson', email: 'liam.johnson@email.com', gender: 'male', age: 45, address: '789 Oak Rd, Chicago', bloodGroup: 'B+', emergencyContact: '+1 555 3333', medicalNotes: 'Diabetic - Type 2' },
  ]
  for (const p of patientsData) {
    const u = await db.user.create({
      data: {
        email: p.email,
        passwordHash: patientPass,
        firstName: p.firstName,
        lastName: p.lastName,
        role: 'PATIENT',
        phone: `+1 555 ${String(Math.floor(Math.random() * 9000) + 1000)}`,
        avatarUrl: DEFAULT_AVATAR(`${p.firstName} ${p.lastName}`, 'b6e3f4'),
      },
    })
    await db.patient.create({
      data: {
        userId: u.id,
        gender: p.gender,
        age: p.age,
        address: p.address,
        bloodGroup: p.bloodGroup,
        emergencyContact: p.emergencyContact,
        medicalNotes: p.medicalNotes,
      },
    })
  }
  console.log(`  ✓ ${patientsData.length} demo patients`)

  const today = new Date()
  const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const todayStr = fmt(today)
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1)
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1)

  const john = await db.user.findUnique({ where: { email: 'john.smith@email.com' } })
  const maria = await db.user.findUnique({ where: { email: 'maria.garcia@email.com' } })

  if (john && maria && createdDoctors.length > 0) {
    const cardDoc = createdDoctors.find((d) => d.specialty === 'Cardiology')!
    const pedsDoc = createdDoctors.find((d) => d.specialty === 'Pediatrics')!
    const cardioSvc = services.find((s) => s.name === 'Cardiology')!
    const pedsSvc = services.find((s) => s.name === 'Pediatrics')!

    await db.appointment.create({
      data: {
        appointmentNo: `APT-2025-1001`,
        patientId: john.id,
        doctorId: cardDoc.id,
        serviceId: cardioSvc.id,
        date: fmt(tomorrow),
        timeSlot: '10:00',
        consultationType: 'clinic',
        status: 'CONFIRMED',
        reason: 'Chest discomfort follow-up',
      },
    })
    const completed = await db.appointment.create({
      data: {
        appointmentNo: `APT-2025-0998`,
        patientId: john.id,
        doctorId: cardDoc.id,
        serviceId: cardioSvc.id,
        date: fmt(yesterday),
        timeSlot: '14:00',
        consultationType: 'clinic',
        status: 'COMPLETED',
        reason: 'Annual checkup',
      },
    })
    await db.review.create({
      data: { patientId: john.id, doctorId: cardDoc.id, appointmentId: completed.id, rating: 5, comment: 'Dr. Carter was incredibly thorough and put me at ease. Highly recommend!' },
    })
    // Add prescription for completed appointment
    await db.prescription.create({
      data: {
        appointmentId: completed.id,
        diagnosis: 'Stage 1 Hypertension',
        medications: JSON.stringify([
          { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', duration: '30 days' },
          { name: 'Aspirin', dosage: '81mg', frequency: 'Once daily', duration: '30 days' },
        ]),
        instructions: 'Monitor blood pressure every morning. Reduce sodium intake to under 2g per day. Avoid strenuous activity for 1 week.',
        followUp: 'Follow-up appointment in 2 weeks to reassess blood pressure and medication effectiveness.',
      },
    })
    // Add messages to the confirmed appointment
    const confirmedAppt = await db.appointment.findFirst({
      where: { appointmentNo: 'APT-2025-1001' },
    })
    if (confirmedAppt) {
      await db.message.create({
        data: { appointmentId: confirmedAppt.id, senderId: john.id, content: 'Hi Dr. Carter, I have a few questions about my upcoming appointment. Should I bring my previous test results?' },
      })
      await db.message.create({
        data: { appointmentId: confirmedAppt.id, senderId: cardDoc.user.id, content: 'Hello John, yes please bring your last ECG and blood test results. Also, please fast for 8 hours before the appointment. See you tomorrow at 10!' },
      })
      await db.message.create({
        data: { appointmentId: confirmedAppt.id, senderId: john.id, content: 'Thank you, I will. Looking forward to it.' },
      })
    }
    await db.appointment.create({
      data: {
        appointmentNo: `APT-2025-1002`,
        patientId: maria.id,
        doctorId: pedsDoc.id,
        serviceId: pedsSvc.id,
        date: todayStr,
        timeSlot: '11:30',
        consultationType: 'clinic',
        status: 'PENDING',
        reason: 'Vaccination for my daughter',
      },
    })
  }

  const reviewsData = [
    { doctorIdx: 1, patientIdx: 0, rating: 5, comment: 'Wonderful with kids! My son loves visiting Dr. Rodriguez.' },
    { doctorIdx: 2, patientIdx: 1, rating: 5, comment: 'Took time to explain everything clearly. Excellent doctor.' },
    { doctorIdx: 3, patientIdx: 0, rating: 4, comment: 'Great skin treatment results. Wait time was a bit long.' },
    { doctorIdx: 4, patientIdx: 1, rating: 5, comment: 'Fixed my knee issue after years of pain. Thank you!' },
    { doctorIdx: 6, patientIdx: 0, rating: 5, comment: 'Caring and attentive. Best GP Ive had.' },
    { doctorIdx: 7, patientIdx: 1, rating: 5, comment: 'Painless dental work. Beautiful clinic too.' },
  ]
  for (const r of reviewsData) {
    const doc = createdDoctors[r.doctorIdx]
    const p = [john, maria][r.patientIdx]
    if (!doc || !p) continue
    await db.review.create({ data: { patientId: p.id, doctorId: doc.id, rating: r.rating, comment: r.comment } })
  }

  await db.notification.create({
    data: {
      userId: admin.id,
      title: 'System initialized',
      message: 'Demo data has been seeded. Admin credentials: admin@medicare.com / admin123',
      type: 'SYSTEM',
    },
  })

  console.log('✅ Seed complete!')
  console.log('   Admin:     admin@medicare.com / admin123')
  console.log('   Doctor:    james.carter@medicare.com / doctor123')
  console.log('   Patient:   john.smith@email.com / patient123')
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
