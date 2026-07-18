const mongoose = require('mongoose');
const CareerProfile = require('../models/CareerProfile');
const connectDB = require('../config/database');

const careerData = [
  {
    careerName: 'AI Engineer',
    careerCategory: 'Technology',
    careerDescription: 'AI Engineers develop intelligent systems and machine learning models to solve complex problems.',
    careerOverview: 'AI Engineering combines software engineering with data science to create systems that can learn and make decisions.',
    industry: 'Technology',
    preferredStream: 'Computer Science',
    preferredSubjects: ['Mathematics', 'Computer Science', 'Physics', 'Statistics'],
    minimumRecommendedPercentage: 75,
    requiredSkills: ['Programming', 'Problem Solving', 'Analytical Thinking', 'Mathematics', 'Data Analysis'],
    careerInterests: ['Artificial Intelligence', 'Machine Learning', 'Data Science'],
    jobRoles: ['AI Engineer', 'Machine Learning Engineer', 'Data Scientist', 'Research Scientist', 'AI Researcher'],
    learningRoadmap: [
      { stepNumber: 1, title: 'Learn Python', description: 'Master Python programming fundamentals and libraries like NumPy, Pandas' },
      { stepNumber: 2, title: 'Learn Mathematics', description: 'Study linear algebra, calculus, and probability' },
      { stepNumber: 3, title: 'Learn Machine Learning', description: 'Understand ML algorithms and frameworks like TensorFlow, PyTorch' },
      { stepNumber: 4, title: 'Build Projects', description: 'Create real-world AI projects' },
      { stepNumber: 5, title: 'Specialize', description: 'Choose NLP, Computer Vision, or Reinforcement Learning' },
    ],
    recommendedProjects: ['Chatbot', 'Image Classification', 'Sentiment Analysis', 'Recommendation System', 'Face Recognition'],
    recommendedCertifications: ['TensorFlow Developer', 'AWS Machine Learning', 'Google AI ML', 'Microsoft Azure AI'],
    recommendedCollegeCourses: ['B.Tech CSE', 'B.Tech AI/ML', 'M.Tech AI', 'B.Sc Computer Science', 'M.Sc Data Science'],
    careerGrowth: {
      entryLevel: 'Junior AI Engineer - 3-6 LPA',
      midLevel: 'AI Engineer - 8-15 LPA',
      seniorLevel: 'Senior AI Engineer/Lead - 15-30+ LPA',
      futureScope: 'Excellent growth with AI adoption across industries'
    },
    salaryRange: { minimum: 600000, maximum: 3000000, currency: 'INR' },
    employmentTypes: ['Private', 'Startup', 'Remote', 'Hybrid']
  },
  {
    careerName: 'Data Scientist',
    careerCategory: 'Technology',
    careerDescription: 'Data Scientists analyze complex data to help organizations make informed decisions.',
    careerOverview: 'Data Science involves extracting insights from data using statistical methods and machine learning.',
    industry: 'Technology',
    preferredStream: 'Computer Science',
    preferredSubjects: ['Mathematics', 'Statistics', 'Computer Science', 'Economics'],
    minimumRecommendedPercentage: 70,
    requiredSkills: ['Data Analysis', 'Programming', 'Statistics', 'Problem Solving', 'Communication'],
    careerInterests: ['Data Science', 'Artificial Intelligence', 'Software Development'],
    jobRoles: ['Data Scientist', 'Data Analyst', 'Business Analyst', 'Research Analyst', 'ML Engineer'],
    learningRoadmap: [
      { stepNumber: 1, title: 'Learn Statistics', description: 'Master statistical concepts and probability' },
      { stepNumber: 2, title: 'Learn Python/R', description: 'Learn data manipulation libraries' },
      { stepNumber: 3, title: 'Data Visualization', description: 'Learn tools like Tableau, Power BI, Matplotlib' },
      { stepNumber: 4, title: 'Machine Learning', description: 'Study ML algorithms and applications' },
      { stepNumber: 5, title: 'Big Data', description: 'Learn Hadoop, Spark, and data engineering' },
    ],
    recommendedProjects: ['Sales Prediction', 'Customer Segmentation', 'Fraud Detection', 'Stock Price Prediction', 'Dashboard'],
    recommendedCertifications: ['Google Data Analytics', 'IBM Data Science', 'SAS Certified Data Scientist', 'Databricks'],
    recommendedCollegeCourses: ['B.Tech CSE', 'B.Sc Statistics', 'M.Sc Data Science', 'BBA Analytics', 'MBA Data Analytics'],
    careerGrowth: {
      entryLevel: 'Junior Data Scientist - 4-8 LPA',
      midLevel: 'Data Scientist - 10-20 LPA',
      seniorLevel: 'Senior Data Scientist/Lead - 20-40+ LPA',
      futureScope: 'High demand across all industries'
    },
    salaryRange: { minimum: 500000, maximum: 3500000, currency: 'INR' },
    employmentTypes: ['Private', 'Startup', 'Remote', 'Hybrid']
  },
  {
    careerName: 'Software Engineer',
    careerCategory: 'Technology',
    careerDescription: 'Software Engineers design, develop, and maintain software applications and systems.',
    careerOverview: 'Software Engineering involves the systematic approach to software development using engineering principles.',
    industry: 'Technology',
    preferredStream: 'Computer Science',
    preferredSubjects: ['Computer Science', 'Mathematics', 'Physics'],
    minimumRecommendedPercentage: 65,
    requiredSkills: ['Programming', 'Problem Solving', 'Teamwork', 'Communication', 'Analytical Thinking'],
    careerInterests: ['Software Development', 'Web Development', 'Mobile Development'],
    jobRoles: ['Software Engineer', 'Full Stack Developer', 'Backend Developer', 'Frontend Developer', 'Technical Lead'],
    learningRoadmap: [
      { stepNumber: 1, title: 'Learn Programming', description: 'Master at least one programming language' },
      { stepNumber: 2, title: 'Learn DSA', description: 'Study data structures and algorithms' },
      { stepNumber: 3, title: 'Learn Frameworks', description: 'Master React, Node.js, or other frameworks' },
      { stepNumber: 4, title: 'Build Projects', description: 'Create full-stack applications' },
      { stepNumber: 5, title: 'System Design', description: 'Learn scalable architecture design' },
    ],
    recommendedProjects: ['E-commerce Website', 'Social Media App', 'Task Management System', 'API Development', 'Real-time Chat App'],
    recommendedCertifications: ['AWS Developer', 'Azure Developer', 'Google Cloud Developer', 'Oracle Java'],
    recommendedCollegeCourses: ['B.Tech CSE', 'B.Tech IT', 'BCA', 'B.Sc Computer Science', 'M.Tech Software Engineering'],
    careerGrowth: {
      entryLevel: 'Junior Software Engineer - 3-6 LPA',
      midLevel: 'Software Engineer - 8-15 LPA',
      seniorLevel: 'Senior Software Engineer/Architect - 15-35+ LPA',
      futureScope: 'Stable career with constant evolution'
    },
    salaryRange: { minimum: 400000, maximum: 3000000, currency: 'INR' },
    employmentTypes: ['Private', 'Startup', 'Remote', 'Hybrid', 'Freelance']
  },
  {
    careerName: 'Cyber Security Analyst',
    careerCategory: 'Technology',
    careerDescription: 'Cyber Security Analysts protect organizations from cyber threats and security breaches.',
    careerOverview: 'Cyber Security involves protecting systems, networks, and data from digital attacks.',
    industry: 'Technology',
    preferredStream: 'Computer Science',
    preferredSubjects: ['Computer Science', 'Mathematics', 'Networks'],
    minimumRecommendedPercentage: 65,
    requiredSkills: ['Problem Solving', 'Analytical Thinking', 'Technical Writing', 'Communication', 'Attention to Detail'],
    careerInterests: ['Cyber Security', 'Software Development', 'Network Engineering'],
    jobRoles: ['Security Analyst', 'Penetration Tester', 'Security Consultant', 'Security Engineer', 'SOC Analyst'],
    learningRoadmap: [
      { stepNumber: 1, title: 'Learn Networking', description: 'Understand TCP/IP, OSI model, network protocols' },
      { stepNumber: 2, title: 'Learn Security Basics', description: 'Study cryptography, authentication, access control' },
      { stepNumber: 3, title: 'Learn Tools', description: 'Master Wireshark, Nmap, Metasploit, Burp Suite' },
      { stepNumber: 4, title: 'Get Certified', description: 'Obtain CEH, CompTIA Security+ certifications' },
      { stepNumber: 5, title: 'Practice', description: 'Participate in CTF competitions and bug bounties' },
    ],
    recommendedProjects: ['Vulnerability Scanner', 'Firewall Configuration', 'Security Audit Tool', 'Intrusion Detection System', 'Password Manager'],
    recommendedCertifications: ['CEH', 'CompTIA Security+', 'CISSP', 'OSCP', 'CISM'],
    recommendedCollegeCourses: ['B.Tech CSE', 'B.Tech Information Security', 'BCA', 'M.Tech Cyber Security', 'B.Sc Computer Science'],
    careerGrowth: {
      entryLevel: 'Junior Security Analyst - 4-8 LPA',
      midLevel: 'Security Analyst - 10-20 LPA',
      seniorLevel: 'Security Manager/Architect - 20-40+ LPA',
      futureScope: 'Critical role with increasing cyber threats'
    },
    salaryRange: { minimum: 500000, maximum: 3500000, currency: 'INR' },
    employmentTypes: ['Private', 'Government', 'Startup', 'Remote']
  },
  {
    careerName: 'Web Developer',
    careerCategory: 'Technology',
    careerDescription: 'Web Developers create and maintain websites and web applications.',
    careerOverview: 'Web Development involves building websites using HTML, CSS, JavaScript, and various frameworks.',
    industry: 'Technology',
    preferredStream: 'Computer Science',
    preferredSubjects: ['Computer Science', 'Mathematics'],
    minimumRecommendedPercentage: 60,
    requiredSkills: ['Programming', 'Creativity', 'Problem Solving', 'Communication', 'Teamwork'],
    careerInterests: ['Web Development', 'Software Development', 'Design'],
    jobRoles: ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Web Designer', 'UI Developer'],
    learningRoadmap: [
      { stepNumber: 1, title: 'Learn HTML/CSS', description: 'Master web fundamentals and styling' },
      { stepNumber: 2, title: 'Learn JavaScript', description: 'Understand JS, DOM manipulation, ES6+' },
      { stepNumber: 3, title: 'Learn Frameworks', description: 'Master React, Angular, or Vue.js' },
      { stepNumber: 4, title: 'Backend Development', description: 'Learn Node.js, databases, APIs' },
      { stepNumber: 5, title: 'Deployment', description: 'Learn hosting, CI/CD, and DevOps basics' },
    ],
    recommendedProjects: ['Portfolio Website', 'E-commerce Site', 'Blog Platform', 'Weather App', 'Task Manager'],
    recommendedCertifications: ['Meta Frontend Developer', 'AWS Cloud Practitioner', 'Google UX Design', 'FreeCodeCamp'],
    recommendedCollegeCourses: ['B.Tech CSE', 'BCA', 'B.Sc Computer Science', 'Diploma in Web Development', 'Self-paced courses'],
    careerGrowth: {
      entryLevel: 'Junior Web Developer - 2-5 LPA',
      midLevel: 'Web Developer - 6-12 LPA',
      seniorLevel: 'Senior Web Developer/Lead - 12-25+ LPA',
      futureScope: 'High demand with growing digital presence'
    },
    salaryRange: { minimum: 300000, maximum: 2500000, currency: 'INR' },
    employmentTypes: ['Private', 'Startup', 'Remote', 'Hybrid', 'Freelance']
  },
  {
    careerName: 'Cloud Engineer',
    careerCategory: 'Technology',
    careerDescription: 'Cloud Engineers design and manage cloud computing infrastructure and services.',
    careerOverview: 'Cloud Engineering involves deploying and managing applications on cloud platforms like AWS, Azure, GCP.',
    industry: 'Technology',
    preferredStream: 'Computer Science',
    preferredSubjects: ['Computer Science', 'Networks', 'Mathematics'],
    minimumRecommendedPercentage: 65,
    requiredSkills: ['Problem Solving', 'Technical Writing', 'Communication', 'Analytical Thinking', 'Teamwork'],
    careerInterests: ['Cloud Computing', 'Software Development', 'DevOps'],
    jobRoles: ['Cloud Engineer', 'DevOps Engineer', 'Cloud Architect', 'SRE', 'Infrastructure Engineer'],
    learningRoadmap: [
      { stepNumber: 1, title: 'Learn Linux', description: 'Master Linux administration and scripting' },
      { stepNumber: 2, title: 'Learn Networking', description: 'Understand networking fundamentals' },
      { stepNumber: 3, title: 'Choose Cloud Platform', description: 'Learn AWS, Azure, or GCP' },
      { stepNumber: 4, title: 'Learn DevOps', description: 'Master Docker, Kubernetes, CI/CD' },
      { stepNumber: 5, title: 'Get Certified', description: 'Obtain cloud platform certifications' },
    ],
    recommendedProjects: ['Cloud Infrastructure Setup', 'CI/CD Pipeline', 'Serverless Application', 'Container Orchestration', 'Monitoring System'],
    recommendedCertifications: ['AWS Solutions Architect', 'Azure Administrator', 'Google Cloud Architect', 'Kubernetes', 'Terraform'],
    recommendedCollegeCourses: ['B.Tech CSE', 'B.Tech IT', 'BCA', 'M.Tech Cloud Computing', 'B.Sc Computer Science'],
    careerGrowth: {
      entryLevel: 'Junior Cloud Engineer - 4-8 LPA',
      midLevel: 'Cloud Engineer - 10-20 LPA',
      seniorLevel: 'Cloud Architect - 20-40+ LPA',
      futureScope: 'Excellent growth with cloud adoption'
    },
    salaryRange: { minimum: 500000, maximum: 4000000, currency: 'INR' },
    employmentTypes: ['Private', 'Startup', 'Remote', 'Hybrid']
  },
  {
    careerName: 'DevOps Engineer',
    careerCategory: 'Technology',
    careerDescription: 'DevOps Engineers bridge development and operations to improve software delivery and reliability.',
    careerOverview: 'DevOps involves automating and integrating the processes between software development and IT operations.',
    industry: 'Technology',
    preferredStream: 'Computer Science',
    preferredSubjects: ['Computer Science', 'Networks', 'Mathematics'],
    minimumRecommendedPercentage: 65,
    requiredSkills: ['Problem Solving', 'Teamwork', 'Communication', 'Technical Writing', 'Analytical Thinking'],
    careerInterests: ['Software Development', 'Cloud Computing', 'System Administration'],
    jobRoles: ['DevOps Engineer', 'SRE', 'Build Engineer', 'Release Manager', 'Automation Engineer'],
    learningRoadmap: [
      { stepNumber: 1, title: 'Learn Scripting', description: 'Master Python, Bash, or PowerShell' },
      { stepNumber: 2, title: 'Learn CI/CD', description: 'Understand Jenkins, GitLab CI, GitHub Actions' },
      { stepNumber: 3, title: 'Learn Containers', description: 'Master Docker and Kubernetes' },
      { stepNumber: 4, title: 'Learn IaC', description: 'Study Terraform, Ansible, CloudFormation' },
      { stepNumber: 5, title: 'Monitoring', description: 'Learn Prometheus, Grafana, ELK stack' },
    ],
    recommendedProjects: ['CI/CD Pipeline', 'Dockerized Application', 'Kubernetes Cluster', 'Infrastructure as Code', 'Monitoring Dashboard'],
    recommendedCertifications: ['AWS DevOps', 'Azure DevOps', 'Kubernetes Administrator', 'Jenkins', 'Terraform Associate'],
    recommendedCollegeCourses: ['B.Tech CSE', 'B.Tech IT', 'BCA', 'M.Tech DevOps', 'B.Sc Computer Science'],
    careerGrowth: {
      entryLevel: 'Junior DevOps Engineer - 4-8 LPA',
      midLevel: 'DevOps Engineer - 10-22 LPA',
      seniorLevel: 'DevOps Architect/Lead - 22-45+ LPA',
      futureScope: 'Critical role in modern software development'
    },
    salaryRange: { minimum: 500000, maximum: 4000000, currency: 'INR' },
    employmentTypes: ['Private', 'Startup', 'Remote', 'Hybrid']
  },
  {
    careerName: 'UI/UX Designer',
    careerCategory: 'Design',
    careerDescription: 'UI/UX Designers create intuitive and visually appealing user interfaces and experiences.',
    careerOverview: 'UI/UX Design involves understanding user needs and creating designs that are both functional and beautiful.',
    industry: 'Design',
    preferredStream: 'Arts',
    preferredSubjects: ['Design', 'Psychology', 'Computer Science'],
    minimumRecommendedPercentage: 60,
    requiredSkills: ['Creativity', 'Communication', 'Problem Solving', 'Teamwork', 'Presentation Skills'],
    careerInterests: ['Design', 'Software Development', 'Psychology'],
    jobRoles: ['UI Designer', 'UX Designer', 'Product Designer', 'UX Researcher', 'Design Lead'],
    learningRoadmap: [
      { stepNumber: 1, title: 'Learn Design Principles', description: 'Study color theory, typography, layout' },
      { stepNumber: 2, title: 'Learn Tools', description: 'Master Figma, Sketch, Adobe XD' },
      { stepNumber: 3, title: 'User Research', description: 'Understand user testing and research methods' },
      { stepNumber: 4, title: 'Prototyping', description: 'Create interactive prototypes and wireframes' },
      { stepNumber: 5, title: 'Build Portfolio', description: 'Showcase your best design work' },
    ],
    recommendedProjects: ['Mobile App Design', 'Website Redesign', 'E-commerce UI', 'Dashboard Design', 'User Research Study'],
    recommendedCertifications: ['Google UX Design', 'Meta UX Professional', 'Adobe Certified', 'Figma Certified'],
    recommendedCollegeCourses: ['B.Des', 'BFA Design', 'B.Sc Design', 'Diploma in UI/UX', 'Self-paced courses'],
    careerGrowth: {
      entryLevel: 'Junior UI/UX Designer - 3-6 LPA',
      midLevel: 'UI/UX Designer - 8-15 LPA',
      seniorLevel: 'Senior Designer/Lead - 15-30+ LPA',
      futureScope: 'Growing demand with focus on user experience'
    },
    salaryRange: { minimum: 350000, maximum: 3000000, currency: 'INR' },
    employmentTypes: ['Private', 'Startup', 'Remote', 'Hybrid', 'Freelance']
  },
  {
    careerName: 'Doctor',
    careerCategory: 'Healthcare',
    careerDescription: 'Doctors diagnose and treat illnesses, injuries, and other health conditions.',
    careerOverview: 'Medicine involves the science and practice of diagnosing, treating, and preventing disease.',
    industry: 'Healthcare',
    preferredStream: 'Biology',
    preferredSubjects: ['Biology', 'Chemistry', 'Physics', 'Mathematics'],
    minimumRecommendedPercentage: 85,
    requiredSkills: ['Problem Solving', 'Communication', 'Critical Thinking', 'Empathy', 'Attention to Detail'],
    careerInterests: ['Medicine', 'Healthcare', 'Biology'],
    jobRoles: ['General Physician', 'Surgeon', 'Specialist', 'Medical Officer', 'Researcher'],
    learningRoadmap: [
      { stepNumber: 1, title: 'NEET Preparation', description: 'Prepare for medical entrance exam' },
      { stepNumber: 2, title: 'MBBS', description: 'Complete 5.5 year MBBS program' },
      { stepNumber: 3, title: 'Internship', description: 'Complete mandatory internship' },
      { stepNumber: 4, title: 'Specialization', description: ' Pursue MD/MS or PG diploma' },
      { stepNumber: 5, title: 'Practice', description: 'Start practice or join hospital' },
    ],
    recommendedProjects: ['Clinical Research', 'Health Camps', 'Medical Publications', 'Case Studies', 'Community Health Programs'],
    recommendedCertifications: ['MBBS', 'MD/MS', 'DNB', 'MRCP', 'USMLE'],
    recommendedCollegeCourses: ['MBBS', 'BDS', 'BHMS', 'BAMS', 'B.Pharma'],
    careerGrowth: {
      entryLevel: 'Junior Resident - 6-12 LPA',
      midLevel: 'Specialist - 15-30 LPA',
      seniorLevel: 'Senior Consultant/HOD - 30-80+ LPA',
      futureScope: 'Respected profession with stable growth'
    },
    salaryRange: { minimum: 600000, maximum: 8000000, currency: 'INR' },
    employmentTypes: ['Private', 'Government', 'Startup']
  },
  {
    careerName: 'Mechanical Engineer',
    careerCategory: 'Engineering',
    careerDescription: 'Mechanical Engineers design, develop, and test mechanical devices and systems.',
    careerOverview: 'Mechanical Engineering involves the design, analysis, and manufacturing of mechanical systems.',
    industry: 'Engineering',
    preferredStream: 'Science',
    preferredSubjects: ['Physics', 'Chemistry', 'Mathematics'],
    minimumRecommendedPercentage: 70,
    requiredSkills: ['Problem Solving', 'Analytical Thinking', 'Technical Writing', 'Teamwork', 'Creativity'],
    careerInterests: ['Engineering', 'Manufacturing', 'Automotive'],
    jobRoles: ['Mechanical Engineer', 'Design Engineer', 'Manufacturing Engineer', 'R&D Engineer', 'Project Engineer'],
    learningRoadmap: [
      { stepNumber: 1, title: 'B.Tech Mechanical', description: 'Complete mechanical engineering degree' },
      { stepNumber: 2, title: 'CAD Software', description: 'Master AutoCAD, SolidWorks, CATIA' },
      { stepNumber: 3, title: 'Internship', description: 'Gain industry experience' },
      { stepNumber: 4, title: 'Specialization', description: 'Choose automotive, aerospace, or manufacturing' },
      { stepNumber: 5, title: 'Certifications', description: 'Get Six Sigma, PMP certifications' },
    ],
    recommendedProjects: ['Robot Design', 'CAD Models', 'Thermal Analysis', 'Manufacturing Process', 'Product Design'],
    recommendedCertifications: ['AutoCAD', 'SolidWorks', 'Six Sigma', 'PMP', 'CATIA'],
    recommendedCollegeCourses: ['B.Tech Mechanical', 'B.E Mechanical', 'Diploma Mechanical', 'M.Tech Mechanical', 'PhD Mechanical'],
    careerGrowth: {
      entryLevel: 'Graduate Engineer Trainee - 3-5 LPA',
      midLevel: 'Mechanical Engineer - 6-12 LPA',
      seniorLevel: 'Senior Engineer/Manager - 12-25+ LPA',
      futureScope: 'Core engineering with steady demand'
    },
    salaryRange: { minimum: 350000, maximum: 2500000, currency: 'INR' },
    employmentTypes: ['Private', 'Government', 'Startup']
  },
  {
    careerName: 'Civil Engineer',
    careerCategory: 'Engineering',
    careerDescription: 'Civil Engineers design, build, and maintain infrastructure projects like roads, bridges, and buildings.',
    careerOverview: 'Civil Engineering involves the planning, design, and construction of infrastructure.',
    industry: 'Engineering',
    preferredStream: 'Science',
    preferredSubjects: ['Physics', 'Chemistry', 'Mathematics'],
    minimumRecommendedPercentage: 65,
    requiredSkills: ['Problem Solving', 'Analytical Thinking', 'Teamwork', 'Communication', 'Project Management'],
    careerInterests: ['Engineering', 'Construction', 'Architecture'],
    jobRoles: ['Civil Engineer', 'Structural Engineer', 'Site Engineer', 'Project Manager', 'Urban Planner'],
    learningRoadmap: [
      { stepNumber: 1, title: 'B.Tech Civil', description: 'Complete civil engineering degree' },
      { stepNumber: 2, title: 'Learn Software', description: 'Master STAAD, AutoCAD, Revit' },
      { stepNumber: 3, title: 'Site Experience', description: 'Gain on-site construction experience' },
      { stepNumber: 4, title: 'Specialization', description: 'Choose structural, transportation, or environmental' },
      { stepNumber: 5, title: 'Licensure', description: 'Obtain professional engineering license' },
    ],
    recommendedProjects: ['Building Design', 'Bridge Design', 'Road Planning', 'Structural Analysis', 'Construction Management'],
    recommendedCertifications: ['AutoCAD', 'Revit', 'STAAD Pro', 'PMP', 'LEED'],
    recommendedCollegeCourses: ['B.Tech Civil', 'B.E Civil', 'Diploma Civil', 'M.Tech Civil', 'B.Arch'],
    careerGrowth: {
      entryLevel: 'Graduate Engineer Trainee - 3-5 LPA',
      midLevel: 'Civil Engineer - 6-12 LPA',
      seniorLevel: 'Project Manager - 12-30+ LPA',
      futureScope: 'Essential for infrastructure development'
    },
    salaryRange: { minimum: 350000, maximum: 3000000, currency: 'INR' },
    employmentTypes: ['Private', 'Government', 'Startup']
  },
  {
    careerName: 'Chartered Accountant',
    careerCategory: 'Finance',
    careerDescription: 'Chartered Accountants provide financial advice, audit accounts, and handle taxation.',
    careerOverview: 'Chartered Accountancy involves accounting, auditing, taxation, and financial management.',
    industry: 'Finance',
    preferredStream: 'Commerce',
    preferredSubjects: ['Accountancy', 'Economics', 'Mathematics', 'Business Studies'],
    minimumRecommendedPercentage: 75,
    requiredSkills: ['Analytical Thinking', 'Problem Solving', 'Communication', 'Attention to Detail', 'Time Management'],
    careerInterests: ['Finance', 'Business', 'Accounting'],
    jobRoles: ['CA', 'Auditor', 'Tax Consultant', 'Financial Advisor', 'CFO'],
    learningRoadmap: [
      { stepNumber: 1, title: 'CA Foundation', description: 'Clear CA Foundation exam' },
      { stepNumber: 2, title: 'CA Intermediate', description: 'Clear CA Intermediate exam' },
      { stepNumber: 3, title: 'Articleship', description: 'Complete 3-year articleship' },
      { stepNumber: 4, title: 'CA Final', description: 'Clear CA Final exam' },
      { stepNumber: 5, title: 'Membership', description: 'Obtain ICAI membership' },
    ],
    recommendedProjects: ['Financial Audits', 'Tax Planning', 'Financial Analysis', 'Business Valuation', 'Internal Controls'],
    recommendedCertifications: ['CA', 'CFA', 'CPA', 'CMA', 'FRM'],
    recommendedCollegeCourses: ['B.Com', 'B.Com Honors', 'M.Com', 'MBA Finance', 'BBA'],
    careerGrowth: {
      entryLevel: 'Article Assistant - 8-12 LPA (post qualification)',
      midLevel: 'CA - 12-25 LPA',
      seniorLevel: 'Senior CA/CFO - 25-50+ LPA',
      futureScope: 'Prestigious profession with high earning potential'
    },
    salaryRange: { minimum: 800000, maximum: 5000000, currency: 'INR' },
    employmentTypes: ['Private', 'Government', 'Startup', 'Freelance']
  },
  {
    careerName: 'Digital Marketing Specialist',
    careerCategory: 'Marketing',
    careerDescription: 'Digital Marketing Specialists promote products and services through online channels.',
    careerOverview: 'Digital Marketing involves using digital channels to reach and engage customers.',
    industry: 'Marketing',
    preferredStream: 'Commerce',
    preferredSubjects: ['Marketing', 'Economics', 'English', 'Business Studies'],
    minimumRecommendedPercentage: 55,
    requiredSkills: ['Communication', 'Creativity', 'Analytical Thinking', 'Teamwork', 'Presentation Skills'],
    careerInterests: ['Marketing', 'Business', 'Design'],
    jobRoles: ['Digital Marketer', 'SEO Specialist', 'Social Media Manager', 'Content Marketer', 'PPC Specialist'],
    learningRoadmap: [
      { stepNumber: 1, title: 'Learn Fundamentals', description: 'Understand marketing concepts and digital channels' },
      { stepNumber: 2, title: 'SEO/SEM', description: 'Master search engine optimization and marketing' },
      { stepNumber: 3, title: 'Social Media', description: 'Learn social media marketing and management' },
      { stepNumber: 4, title: 'Content Marketing', description: 'Understand content strategy and creation' },
      { stepNumber: 5, title: 'Analytics', description: 'Master Google Analytics and data analysis' },
    ],
    recommendedProjects: ['Social Media Campaign', 'SEO Audit', 'Content Strategy', 'Email Marketing', 'Website Optimization'],
    recommendedCertifications: ['Google Digital Garage', 'HubSpot', 'Google Analytics', 'Facebook Blueprint', 'SEMrush'],
    recommendedCollegeCourses: ['BBA Marketing', 'B.Com', 'MBA Marketing', 'BA Mass Communication', 'Self-paced courses'],
    careerGrowth: {
      entryLevel: 'Digital Marketing Executive - 2-5 LPA',
      midLevel: 'Digital Marketing Manager - 6-15 LPA',
      seniorLevel: 'Marketing Head - 15-30+ LPA',
      futureScope: 'Growing field with digital transformation'
    },
    salaryRange: { minimum: 250000, maximum: 3000000, currency: 'INR' },
    employmentTypes: ['Private', 'Startup', 'Remote', 'Hybrid', 'Freelance']
  },
  {
    careerName: 'Lawyer',
    careerCategory: 'Law',
    careerDescription: 'Lawyers advise clients on legal rights and obligations and represent them in legal proceedings.',
    careerOverview: 'Law involves the study and practice of rules and regulations enforced by institutions.',
    industry: 'Law',
    preferredStream: 'Arts',
    preferredSubjects: ['Political Science', 'History', 'English', 'Economics'],
    minimumRecommendedPercentage: 60,
    requiredSkills: ['Communication', 'Critical Thinking', 'Problem Solving', 'Research', 'Presentation Skills'],
    careerInterests: ['Law', 'Government', 'Social Work'],
    jobRoles: ['Advocate', 'Corporate Lawyer', 'Legal Advisor', 'Public Prosecutor', 'Judge'],
    learningRoadmap: [
      { stepNumber: 1, title: 'LLB', description: 'Complete 3-year or 5-year LLB program' },
      { stepNumber: 2, title: 'Internship', description: 'Gain practical experience under senior advocates' },
      { stepNumber: 3, title: 'Bar Council', description: 'Register with Bar Council' },
      { stepNumber: 4, title: 'Specialization', description: 'Choose corporate, criminal, or civil law' },
      { stepNumber: 5, title: 'Practice', description: 'Start independent practice or join firm' },
    ],
    recommendedProjects: ['Legal Research', 'Case Studies', 'Drafting Legal Documents', 'Court Proceedings', 'Legal Consultation'],
    recommendedCertifications: ['LLB', 'LLM', 'Company Secretary', 'Bar Council Registration', 'Specialized Certifications'],
    recommendedCollegeCourses: ['BA LLB', 'BBA LLB', 'LLB', 'LLM', 'B.A.L'],
    careerGrowth: {
      entryLevel: 'Junior Advocate - 3-6 LPA',
      midLevel: 'Senior Advocate - 8-20 LPA',
      seniorLevel: 'Senior Counsel/Partner - 20-50+ LPA',
      futureScope: 'Respected profession with diverse opportunities'
    },
    salaryRange: { minimum: 350000, maximum: 5000000, currency: 'INR' },
    employmentTypes: ['Private', 'Government', 'Startup', 'Freelance']
  },
  {
    careerName: 'Teacher',
    careerCategory: 'Education',
    careerDescription: 'Teachers educate students and help them develop knowledge and skills.',
    careerOverview: 'Teaching involves imparting knowledge, skills, and values to students.',
    industry: 'Education',
    preferredStream: 'Arts',
    preferredSubjects: ['Subject of specialization', 'Education', 'Psychology'],
    minimumRecommendedPercentage: 55,
    requiredSkills: ['Communication', 'Patience', 'Creativity', 'Problem Solving', 'Presentation Skills'],
    careerInterests: ['Teaching', 'Education', 'Social Work'],
    jobRoles: ['School Teacher', 'Professor', 'Lecturer', 'Education Consultant', 'Principal'],
    learningRoadmap: [
      { stepNumber: 1, title: 'B.Ed', description: 'Complete Bachelor of Education' },
      { stepNumber: 2, title: 'Subject Specialization', description: 'Master your teaching subject' },
      { stepNumber: 3, title: 'CTET/NET', description: 'Clear teaching eligibility exams' },
      { stepNumber: 4, title: 'Experience', description: 'Gain teaching experience' },
      { stepNumber: 5, title: 'Higher Education', description: 'Pursue M.Ed or PhD for advancement' },
    ],
    recommendedProjects: ['Lesson Planning', 'Curriculum Development', 'Educational Research', 'Teaching Methods', 'Student Assessment'],
    recommendedCertifications: ['B.Ed', 'M.Ed', 'CTET', 'NET', 'PhD'],
    recommendedCollegeCourses: ['B.Ed', 'B.A/B.Sc/B.Com + B.Ed', 'M.Ed', 'PhD Education', 'D.El.Ed'],
    careerGrowth: {
      entryLevel: 'Primary Teacher - 3-5 LPA',
      midLevel: 'PGT/TGT - 6-12 LPA',
      seniorLevel: 'Professor/Principal - 12-30+ LPA',
      futureScope: 'Stable profession with job security'
    },
    salaryRange: { minimum: 300000, maximum: 3000000, currency: 'INR' },
    employmentTypes: ['Government', 'Private', 'Startup']
  }
];

const seedCareers = async () => {
  try {
    await connectDB();
    
    // Clear existing careers
    await CareerProfile.deleteMany({});
    console.log('Existing careers cleared');

    // Insert new careers
    await CareerProfile.insertMany(careerData);
    console.log('Career profiles seeded successfully');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding careers:', error);
    process.exit(1);
  }
};

seedCareers();
