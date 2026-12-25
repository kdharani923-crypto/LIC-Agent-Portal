/**
 * AgentPro – LIC Agent Management Portal
 * data.js: Fictional sample datasets & constants for demo mode
 * NOTE: All names, phone numbers, emails, and financial figures are fictional.
 */

const AgentProData = (function () {
  const POLICY_TYPES = [
    'Endowment Plan',
    'Health Insurance',
    'Money Back Plan',
    'Child Plan',
    'Pension Plan',
    'Term Insurance'
  ];

  const POLICY_STATUSES = ['Active', 'Pending', 'Matured', 'Lapsed', 'Renewal Due'];
  const PAYMENT_STATUSES = ['Paid', 'Pending', 'Overdue'];
  const PAYMENT_METHODS = ['UPI', 'Net Banking', 'Credit Card', 'Debit Card', 'NACH Auto-Debit', 'Cash', 'Cheque'];
  const RENEWAL_STATUSES = ['Upcoming', 'Overdue', 'Renewed', 'Grace Period'];
  const CLAIM_STATUSES = ['Submitted', 'Under Review', 'Approved', 'Rejected', 'Settled'];
  const CLAIM_TYPES = ['Death Claim', 'Maturity Claim', 'Hospitalization / Health', 'Critical Illness', 'Accidental Benefit', 'Survival Benefit'];
  const LEAD_STATUSES = ['New', 'Contacted', 'Interested', 'Follow-up', 'Converted', 'Not Interested'];
  const FREQUENCIES = ['Yearly', 'Half-Yearly', 'Quarterly', 'Monthly'];

  // Configurable sample project commission rates (NOT verified current LIC rules)
  const DEFAULT_COMMISSION_RATES = {
    year1: 25,
    year2: 15,
    year3to5: 10,
    renewal: 5
  };

  function getDefaultState() {
    return {
      settings: {
        agentName: 'Arjun Deshmukh',
        agentCode: 'LIC-DEMO-8421',
        branch: 'Mumbai Central Branch – 901',
        email: 'arjun.deshmukh@agentpro.demo',
        phone: '+91 98200 11223',
        theme: 'light',
        emailAlerts: true,
        renewalAlerts: true,
        premiumAlerts: true,
        monthlyTarget: 350000,
        commissionRates: { ...DEFAULT_COMMISSION_RATES }
      },

      users: [
        {
          id: 'USR-001',
          name: 'Arjun Deshmukh',
          email: 'agent@agentpro.demo',
          password: 'password123',
          role: 'Agent',
          code: 'LIC-DEMO-8421'
        },
        {
          id: 'USR-002',
          name: 'Meenakshi Iyer',
          email: 'admin@agentpro.demo',
          password: 'password123',
          role: 'Admin',
          code: 'ADM-DEMO-0102'
        },
        {
          id: 'USR-003',
          name: 'Rajiv Malhotra',
          email: 'manager@agentpro.demo',
          password: 'password123',
          role: 'Manager',
          code: 'MGR-DEMO-0418'
        }
      ],

      // 10 Fictional Clients
      clients: [
        {
          id: 'CLT-1001',
          name: 'Rohan Sharma',
          email: 'rohan.sharma@example.com',
          phone: '+91 98101 23456',
          address: '42 Green Park Avenue, New Delhi - 110016',
          dob: '1986-04-12',
          nomineeName: 'Priya Sharma',
          nomineeRelation: 'Spouse',
          notes: 'Prefers yearly ECS auto-debit reminders via email.',
          category: 'VIP',
          createdAt: '2026-01-14'
        },
        {
          id: 'CLT-1002',
          name: 'Ananya Nair',
          email: 'ananya.nair@example.com',
          phone: '+91 98450 67890',
          address: '18 MG Road, Indiranagar, Bengaluru - 560038',
          dob: '1991-09-25',
          nomineeName: 'Suresh Nair',
          nomineeRelation: 'Father',
          notes: 'Interested in adding a Child Plan next quarter.',
          category: 'Active',
          createdAt: '2026-02-08'
        },
        {
          id: 'CLT-1003',
          name: 'Vikram Patel',
          email: 'vikram.patel@example.com',
          phone: '+91 98250 11234',
          address: '704 Navrangpura Residency, Ahmedabad - 380009',
          dob: '1979-11-03',
          nomineeName: 'Neha Patel',
          nomineeRelation: 'Spouse',
          notes: 'Owns a small textile business; reviews portfolio every March.',
          category: 'VIP',
          createdAt: '2026-03-19'
        },
        {
          id: 'CLT-1004',
          name: 'Kavita Verma',
          email: 'kavita.verma@example.com',
          phone: '+91 97654 32109',
          address: '12 Koregaon Park Lane 5, Pune - 411001',
          dob: '1988-07-18',
          nomineeName: 'Aarav Verma',
          nomineeRelation: 'Son',
          notes: 'Requested quarterly payment reminders.',
          category: 'Active',
          createdAt: '2026-04-22'
        },
        {
          id: 'CLT-1005',
          name: 'Siddharth Rao',
          email: 'siddharth.rao@example.com',
          phone: '+91 98490 55678',
          address: '89 Jubilee Hills Road 36, Hyderabad - 500033',
          dob: '1983-01-30',
          nomineeName: 'Deepa Rao',
          nomineeRelation: 'Spouse',
          notes: 'IT architect looking for long-term tax-saving endowment.',
          category: 'Active',
          createdAt: '2026-05-11'
        },
        {
          id: 'CLT-1006',
          name: 'Pooja Kulkarni',
          email: 'pooja.kulkarni@example.com',
          phone: '+91 98220 78901',
          address: '305 Shivaji Nagar, Nagpur - 440010',
          dob: '1993-12-09',
          nomineeName: 'Milind Kulkarni',
          nomineeRelation: 'Father',
          notes: 'First-time policyholder; appreciates WhatsApp/email summaries.',
          category: 'New',
          createdAt: '2026-06-27'
        },
        {
          id: 'CLT-1007',
          name: 'Arvind Menon',
          email: 'arvind.menon@example.com',
          phone: '+91 94470 34567',
          address: '56 Panampilly Nagar, Kochi - 682036',
          dob: '1975-06-15',
          nomineeName: 'Lakshmi Menon',
          nomineeRelation: 'Spouse',
          notes: 'Focusing on retirement pension annuity options.',
          category: 'VIP',
          createdAt: '2026-07-16'
        },
        {
          id: 'CLT-1008',
          name: 'Sneha Chatterjee',
          email: 'sneha.chatterjee@example.com',
          phone: '+91 98300 45612',
          address: '21 Salt Lake Sector III, Kolkata - 700106',
          dob: '1990-02-21',
          nomineeName: 'Rohan Chatterjee',
          nomineeRelation: 'Brother',
          notes: 'Follow up on health insurance top-up rider.',
          category: 'Active',
          createdAt: '2026-08-05'
        },
        {
          id: 'CLT-1009',
          name: 'Manish Agarwal',
          email: 'manish.agarwal@example.com',
          phone: '+91 98290 98765',
          address: '9 Malviya Nagar, Jaipur - 302017',
          dob: '1982-10-14',
          nomineeName: 'Sunita Agarwal',
          nomineeRelation: 'Spouse',
          notes: 'Missed last renewal notice — prioritize follow-up call.',
          category: 'Follow-up',
          createdAt: '2026-09-29'
        },
        {
          id: 'CLT-1010',
          name: 'Divya Krishnan',
          email: 'divya.krishnan@example.com',
          phone: '+91 98400 22334',
          address: '14 Adyar 2nd Main Road, Chennai - 600020',
          dob: '1995-08-04',
          nomineeName: 'Karthik Krishnan',
          nomineeRelation: 'Spouse',
          notes: 'Recently married; interested in joint family coverage.',
          category: 'New',
          createdAt: '2026-11-12'
        }
      ],

      // 12 Fictional Policies
      policies: [
        {
          id: 'POL-2026-001',
          clientId: 'CLT-1001',
          clientName: 'Rohan Sharma',
          type: 'Endowment Plan',
          premiumAmount: 48000,
          frequency: 'Yearly',
          term: 20,
          sumAssured: 1200000,
          startDate: '2024-01-15',
          endDate: '2044-01-15',
          status: 'Active',
          documents: []
        },
        {
          id: 'POL-2026-002',
          clientId: 'CLT-1002',
          clientName: 'Ananya Nair',
          type: 'Health Insurance',
          premiumAmount: 22500,
          frequency: 'Yearly',
          term: 15,
          sumAssured: 1000000,
          startDate: '2025-02-10',
          endDate: '2040-02-10',
          status: 'Active',
          documents: []
        },
        {
          id: 'POL-2026-003',
          clientId: 'CLT-1003',
          clientName: 'Vikram Patel',
          type: 'Money Back Plan',
          premiumAmount: 36000,
          frequency: 'Half-Yearly',
          term: 20,
          sumAssured: 1500000,
          startDate: '2023-12-28',
          endDate: '2043-12-28',
          status: 'Renewal Due',
          documents: []
        },
        {
          id: 'POL-2026-004',
          clientId: 'CLT-1004',
          clientName: 'Kavita Verma',
          type: 'Child Plan',
          premiumAmount: 15000,
          frequency: 'Quarterly',
          term: 18,
          sumAssured: 800000,
          startDate: '2024-04-25',
          endDate: '2042-04-25',
          status: 'Active',
          documents: []
        },
        {
          id: 'POL-2026-005',
          clientId: 'CLT-1005',
          clientName: 'Siddharth Rao',
          type: 'Term Insurance',
          premiumAmount: 28000,
          frequency: 'Yearly',
          term: 30,
          sumAssured: 5000000,
          startDate: '2026-05-12',
          endDate: '2056-05-12',
          status: 'Active',
          documents: []
        },
        {
          id: 'POL-2026-006',
          clientId: 'CLT-1006',
          clientName: 'Pooja Kulkarni',
          type: 'Endowment Plan',
          premiumAmount: 18500,
          frequency: 'Half-Yearly',
          term: 20,
          sumAssured: 700000,
          startDate: '2026-06-30',
          endDate: '2046-06-30',
          status: 'Active',
          documents: []
        },
        {
          id: 'POL-2026-007',
          clientId: 'CLT-1007',
          clientName: 'Arvind Menon',
          type: 'Pension Plan',
          premiumAmount: 65000,
          frequency: 'Yearly',
          term: 15,
          sumAssured: 2000000,
          startDate: '2022-01-10',
          endDate: '2037-01-10',
          status: 'Renewal Due',
          documents: []
        },
        {
          id: 'POL-2026-008',
          clientId: 'CLT-1008',
          clientName: 'Sneha Chatterjee',
          type: 'Health Insurance',
          premiumAmount: 19500,
          frequency: 'Yearly',
          term: 10,
          sumAssured: 750000,
          startDate: '2026-08-08',
          endDate: '2036-08-08',
          status: 'Active',
          documents: []
        },
        {
          id: 'POL-2026-009',
          clientId: 'CLT-1009',
          clientName: 'Manish Agarwal',
          type: 'Money Back Plan',
          premiumAmount: 32000,
          frequency: 'Half-Yearly',
          term: 15,
          sumAssured: 1000000,
          startDate: '2021-11-20',
          endDate: '2036-11-20',
          status: 'Lapsed',
          documents: []
        },
        {
          id: 'POL-2026-010',
          clientId: 'CLT-1010',
          clientName: 'Divya Krishnan',
          type: 'Term Insurance',
          premiumAmount: 24000,
          frequency: 'Yearly',
          term: 25,
          sumAssured: 4000000,
          startDate: '2026-11-15',
          endDate: '2051-11-15',
          status: 'Pending',
          documents: []
        },
        {
          id: 'POL-2026-011',
          clientId: 'CLT-1001',
          clientName: 'Rohan Sharma',
          type: 'Pension Plan',
          premiumAmount: 42000,
          frequency: 'Yearly',
          term: 15,
          sumAssured: 1400000,
          startDate: '2011-12-01',
          endDate: '2026-12-01',
          status: 'Matured',
          documents: []
        },
        {
          id: 'POL-2026-012',
          clientId: 'CLT-1003',
          clientName: 'Vikram Patel',
          type: 'Child Plan',
          premiumAmount: 27000,
          frequency: 'Yearly',
          term: 18,
          sumAssured: 1100000,
          startDate: '2025-12-30',
          endDate: '2043-12-30',
          status: 'Renewal Due',
          documents: []
        }
      ],

      // 10 Premium Payment Records
      premiums: [
        {
          id: 'PAY-5001',
          policyId: 'POL-2026-001',
          clientName: 'Rohan Sharma',
          amount: 48000,
          dueDate: '2026-01-15',
          paymentDate: '2026-01-12',
          method: 'NACH Auto-Debit',
          status: 'Paid'
        },
        {
          id: 'PAY-5002',
          policyId: 'POL-2026-002',
          clientName: 'Ananya Nair',
          amount: 22500,
          dueDate: '2026-02-10',
          paymentDate: '2026-02-09',
          method: 'UPI',
          status: 'Paid'
        },
        {
          id: 'PAY-5003',
          policyId: 'POL-2026-004',
          clientName: 'Kavita Verma',
          amount: 15000,
          dueDate: '2026-04-25',
          paymentDate: '2026-04-22',
          method: 'Net Banking',
          status: 'Paid'
        },
        {
          id: 'PAY-5004',
          policyId: 'POL-2026-005',
          clientName: 'Siddharth Rao',
          amount: 28000,
          dueDate: '2026-05-12',
          paymentDate: '2026-05-12',
          method: 'Credit Card',
          status: 'Paid'
        },
        {
          id: 'PAY-5005',
          policyId: 'POL-2026-006',
          clientName: 'Pooja Kulkarni',
          amount: 18500,
          dueDate: '2026-06-30',
          paymentDate: '2026-06-28',
          method: 'UPI',
          status: 'Paid'
        },
        {
          id: 'PAY-5006',
          policyId: 'POL-2026-008',
          clientName: 'Sneha Chatterjee',
          amount: 19500,
          dueDate: '2026-08-08',
          paymentDate: '2026-08-07',
          method: 'Debit Card',
          status: 'Paid'
        },
        {
          id: 'PAY-5007',
          policyId: 'POL-2026-004',
          clientName: 'Kavita Verma',
          amount: 15000,
          dueDate: '2026-10-25',
          paymentDate: '2026-10-24',
          method: 'Net Banking',
          status: 'Paid'
        },
        {
          id: 'PAY-5008',
          policyId: 'POL-2026-009',
          clientName: 'Manish Agarwal',
          amount: 32000,
          dueDate: '2026-11-20',
          paymentDate: '',
          method: 'Cheque',
          status: 'Overdue'
        },
        {
          id: 'PAY-5009',
          policyId: 'POL-2026-003',
          clientName: 'Vikram Patel',
          amount: 36000,
          dueDate: '2026-12-28',
          paymentDate: '',
          method: 'UPI',
          status: 'Pending'
        },
        {
          id: 'PAY-5010',
          policyId: 'POL-2026-012',
          clientName: 'Vikram Patel',
          amount: 27000,
          dueDate: '2026-12-30',
          paymentDate: '',
          method: 'Net Banking',
          status: 'Pending'
        }
      ],

      // 5 Commission Records (Sample rates)
      commissions: [
        {
          id: 'COM-3001',
          policyId: 'POL-2026-005',
          clientName: 'Siddharth Rao',
          category: 'Year 1',
          eligiblePremium: 28000,
          rate: 25,
          amount: 7000,
          date: '2026-05-15'
        },
        {
          id: 'COM-3002',
          policyId: 'POL-2026-006',
          clientName: 'Pooja Kulkarni',
          category: 'Year 1',
          eligiblePremium: 18500,
          rate: 25,
          amount: 4625,
          date: '2026-07-02'
        },
        {
          id: 'COM-3003',
          policyId: 'POL-2026-002',
          clientName: 'Ananya Nair',
          category: 'Year 2',
          eligiblePremium: 22500,
          rate: 15,
          amount: 3375,
          date: '2026-02-14'
        },
        {
          id: 'COM-3004',
          policyId: 'POL-2026-001',
          clientName: 'Rohan Sharma',
          category: 'Year 3-5',
          eligiblePremium: 48000,
          rate: 10,
          amount: 4800,
          date: '2026-01-18'
        },
        {
          id: 'COM-3005',
          policyId: 'POL-2026-008',
          clientName: 'Sneha Chatterjee',
          category: 'Year 1',
          eligiblePremium: 19500,
          rate: 25,
          amount: 4875,
          date: '2026-08-12'
        }
      ],

      // 5 Renewal Records
      renewals: [
        {
          id: 'REN-4001',
          policyId: 'POL-2026-003',
          clientName: 'Vikram Patel',
          dueDate: '2026-12-28',
          amount: 36000,
          status: 'Upcoming',
          lastReminder: '2026-12-20'
        },
        {
          id: 'REN-4002',
          policyId: 'POL-2026-012',
          clientName: 'Vikram Patel',
          dueDate: '2026-12-30',
          amount: 27000,
          status: 'Upcoming',
          lastReminder: '2026-12-21'
        },
        {
          id: 'REN-4003',
          policyId: 'POL-2026-007',
          clientName: 'Arvind Menon',
          dueDate: '2027-01-10',
          amount: 65000,
          status: 'Upcoming',
          lastReminder: '2026-12-18'
        },
        {
          id: 'REN-4004',
          policyId: 'POL-2026-009',
          clientName: 'Manish Agarwal',
          dueDate: '2026-11-20',
          amount: 32000,
          status: 'Overdue',
          lastReminder: '2026-12-05'
        },
        {
          id: 'REN-4005',
          policyId: 'POL-2026-001',
          clientName: 'Rohan Sharma',
          dueDate: '2026-01-15',
          amount: 48000,
          status: 'Renewed',
          lastReminder: '2026-01-05'
        }
      ],

      // 5 Claims
      claims: [
        {
          id: 'CLM-7001',
          policyId: 'POL-2026-002',
          clientName: 'Ananya Nair',
          claimDate: '2026-09-10',
          amount: 85000,
          type: 'Hospitalization / Health',
          description: 'Cashless hospitalization claim for minor surgery at Bengaluru Multispecialty Hospital.',
          status: 'Approved'
        },
        {
          id: 'CLM-7002',
          policyId: 'POL-2026-011',
          clientName: 'Rohan Sharma',
          claimDate: '2026-12-02',
          amount: 1400000,
          type: 'Maturity Claim',
          description: 'End of 15-year Pension Plan term maturity payout requested.',
          status: 'Under Review'
        },
        {
          id: 'CLM-7003',
          policyId: 'POL-2026-008',
          clientName: 'Sneha Chatterjee',
          claimDate: '2026-11-18',
          amount: 42000,
          type: 'Hospitalization / Health',
          description: 'Diagnostic and inpatient treatment reimbursement submitted with discharge summary.',
          status: 'Submitted'
        },
        {
          id: 'CLM-7004',
          policyId: 'POL-2026-003',
          clientName: 'Vikram Patel',
          claimDate: '2026-06-15',
          amount: 150000,
          type: 'Survival Benefit',
          description: 'Periodic money-back survival payout disbursed on schedule.',
          status: 'Settled'
        },
        {
          id: 'CLM-7005',
          policyId: 'POL-2026-009',
          clientName: 'Manish Agarwal',
          claimDate: '2026-10-05',
          amount: 60000,
          type: 'Critical Illness',
          description: 'Claim declined due to missing waiting period documentation and lapsed status.',
          status: 'Rejected'
        }
      ],

      // 8 Leads
      leads: [
        {
          id: 'LD-9001',
          name: 'Nikhil Joshi',
          email: 'nikhil.joshi@example.com',
          phone: '+91 98111 44556',
          interest: 'Term Insurance',
          budget: 30000,
          source: 'Referral',
          status: 'Interested',
          notes: 'Referred by Rohan Sharma. Looking for ₹1 Cr term cover.',
          createdAt: '2026-12-02'
        },
        {
          id: 'LD-9002',
          name: 'Shruti Bansal',
          email: 'shruti.bansal@example.com',
          phone: '+91 98712 33445',
          interest: 'Child Plan',
          budget: 40000,
          source: 'Website Inquiry',
          status: 'Follow-up',
          notes: 'Scheduled callback on Saturday morning to compare education plans.',
          createdAt: '2026-12-05'
        },
        {
          id: 'LD-9003',
          name: 'Karthik Reddy',
          email: 'karthik.reddy@example.com',
          phone: '+91 99490 77889',
          interest: 'Pension Plan',
          budget: 75000,
          source: 'LinkedIn',
          status: 'New',
          notes: 'Senior consultant exploring early retirement annuity.',
          createdAt: '2026-12-10'
        },
        {
          id: 'LD-9004',
          name: 'Bhavna Mehta',
          email: 'bhavna.mehta@example.com',
          phone: '+91 98204 66778',
          interest: 'Health Insurance',
          budget: 25000,
          source: 'Walk-in',
          status: 'Contacted',
          notes: 'Sent brochure for family floater plan.',
          createdAt: '2026-12-12'
        },
        {
          id: 'LD-9005',
          name: 'Gaurav Tiwari',
          email: 'gaurav.tiwari@example.com',
          phone: '+91 97550 12398',
          interest: 'Endowment Plan',
          budget: 35000,
          source: 'Referral',
          status: 'Interested',
          notes: 'Needs Section 80C tax benefit illustration.',
          createdAt: '2026-12-14'
        },
        {
          id: 'LD-9006',
          name: 'Ritu Saxena',
          email: 'ritu.saxena@example.com',
          phone: '+91 98390 88776',
          interest: 'Money Back Plan',
          budget: 28000,
          source: 'Campaign',
          status: 'Not Interested',
          notes: 'Already purchased cover through employer group policy.',
          createdAt: '2026-12-16'
        },
        {
          id: 'LD-9007',
          name: 'Deepak Choudhary',
          email: 'deepak.ch@example.com',
          phone: '+91 98280 55443',
          interest: 'Endowment Plan',
          budget: 50000,
          source: 'Seminar',
          status: 'Follow-up',
          notes: 'Requested revised quote with accidental rider.',
          createdAt: '2026-12-19'
        },
        {
          id: 'LD-9008',
          name: 'Divya Krishnan',
          email: 'divya.krishnan@example.com',
          phone: '+91 98400 22334',
          interest: 'Term Insurance',
          budget: 24000,
          source: 'Referral',
          status: 'Converted',
          notes: 'Successfully onboarded as CLT-1010.',
          createdAt: '2026-11-05'
        }
      ],

      // Simulated Notifications & Email Log
      notifications: [
        {
          id: 'NTF-1',
          type: 'danger',
          title: 'Overdue Premium Alert',
          message: 'Manish Agarwal (POL-2026-009) payment of ₹32,000 is overdue since 20 Nov 2026.',
          time: '2 hours ago',
          read: false,
          targetSection: 'premiums'
        },
        {
          id: 'NTF-2',
          type: 'warning',
          title: 'Upcoming Renewal Due',
          message: 'Vikram Patel (POL-2026-003) renewal of ₹36,000 is due on 28 Dec 2026.',
          time: '5 hours ago',
          read: false,
          targetSection: 'renewals'
        },
        {
          id: 'NTF-3',
          type: 'info',
          title: 'Claim Under Review',
          message: 'Maturity claim CLM-7002 for Rohan Sharma (₹14,00,000) is awaiting review.',
          time: '1 day ago',
          read: false,
          targetSection: 'claims'
        },
        {
          id: 'NTF-4',
          type: 'success',
          title: 'New Lead Inquiry',
          message: 'Deepak Choudhary expressed interest in an Endowment Plan (₹50,000 budget).',
          time: '2 days ago',
          read: true,
          targetSection: 'leads'
        }
      ]
    };
  }

  return {
    POLICY_TYPES,
    POLICY_STATUSES,
    PAYMENT_STATUSES,
    PAYMENT_METHODS,
    RENEWAL_STATUSES,
    CLAIM_STATUSES,
    CLAIM_TYPES,
    LEAD_STATUSES,
    FREQUENCIES,
    DEFAULT_COMMISSION_RATES,
    getDefaultState
  };
})();
