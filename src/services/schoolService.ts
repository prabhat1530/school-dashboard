import { randomUUID } from 'crypto';
import dayjs from 'dayjs';
import { db } from '../db/client';

const run = (sql: string, ...params: unknown[]) => db.prepare(sql).run(...params);
const get = <T>(sql: string, ...params: unknown[]) => db.prepare(sql).get(...params) as T;
const all = <T>(sql: string, ...params: unknown[]) => db.prepare(sql).all(...params) as T[];

export const admissionsService = {
  create: (payload: {
    studentName: string;
    guardianName?: string;
    desiredClass?: string;
    notes?: string;
  }) => {
    const id = randomUUID();
    run(
      `INSERT INTO admissions (id, studentName, guardianName, desiredClass, notes)
       VALUES (?, ?, ?, ?, ?)`,
      id,
      payload.studentName,
      payload.guardianName,
      payload.desiredClass,
      payload.notes,
    );
    return { id, ...payload, status: 'PENDING' };
  },
  updateStatus: (id: string, status: string) => {
    run('UPDATE admissions SET status = ? WHERE id = ?', status, id);
  },
  list: () => all<{ id: string; studentName: string; status: string; desiredClass: string }>('SELECT * FROM admissions ORDER BY submittedAt DESC'),
};

export const studentService = {
  create: (payload: {
    userId?: string;
    admissionNumber: string;
    fullName: string;
    className?: string;
    section?: string;
    guardianName?: string;
    dateOfBirth?: string;
    address?: string;
  }) => {
    const id = randomUUID();
    run(
      `INSERT INTO students (id, userId, admissionNumber, fullName, className, section, guardianName, dateOfBirth, address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      payload.userId,
      payload.admissionNumber,
      payload.fullName,
      payload.className,
      payload.section,
      payload.guardianName,
      payload.dateOfBirth,
      payload.address,
    );
    return { id, ...payload };
  },
  list: () => all('SELECT * FROM students ORDER BY createdAt DESC'),
  byClass: (className: string, section?: string) =>
    all('SELECT * FROM students WHERE className = ? AND (? IS NULL OR section = ?)', className, section ?? null, section ?? null),
  feeStatus: (studentId: string) =>
    all(
      'SELECT month, amount, status, dueDate FROM fee_payments WHERE studentId = ? ORDER BY dueDate DESC',
      studentId,
    ),
};

type FeePaymentRecord = {
  id: string;
  studentId: string;
  month: string;
  amount: number;
  dueDate?: string;
  status: 'PAID' | 'PENDING';
  recordedBy: string;
  createdAt: string;
};

export const feeService = {
  upsertStructure: (payload: { className: string; term: string; amount: number; type: string }) => {
    const existing = get<{ id: string } | undefined>(
      'SELECT id FROM fee_structures WHERE className = ? AND term = ? AND type = ?',
      payload.className,
      payload.term,
      payload.type,
    );
    if (existing) {
      run('UPDATE fee_structures SET amount = ? WHERE id = ?', payload.amount, existing.id);
      return { id: existing.id, ...payload };
    }
    const id = randomUUID();
    run(
      'INSERT INTO fee_structures (id, className, term, amount, type) VALUES (?, ?, ?, ?, ?)',
      id,
      payload.className,
      payload.term,
      payload.amount,
      payload.type,
    );
    return { id, ...payload };
  },
  listStructures: () =>
    all<{ id: string; className: string; term: string; amount: number; type: string }>(
      'SELECT * FROM fee_structures',
    ),
  recordPayment: (payload: {
    studentId: string;
    month: string;
    amount: number;
    dueDate?: string;
    status: 'PAID' | 'PENDING';
    recordedBy: string;
  }) => {
    const id = randomUUID();
    run(
      `INSERT INTO fee_payments (id, studentId, month, amount, dueDate, status, recordedBy)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      id,
      payload.studentId,
      payload.month,
      payload.amount,
      payload.dueDate,
      payload.status,
      payload.recordedBy,
    );
    return { id, ...payload };
  },
  listPayments: (studentId?: string): FeePaymentRecord[] => {
    if (studentId) {
      return all('SELECT * FROM fee_payments WHERE studentId = ? ORDER BY createdAt DESC', studentId);
    }
    return all('SELECT * FROM fee_payments ORDER BY createdAt DESC');
  },
};

export const attendanceService = {
  record: (payload: { studentId: string; date: string; status: string; recordedBy: string }) => {
    const id = randomUUID();
    run(
      'INSERT INTO attendance_records (id, studentId, date, status, recordedBy) VALUES (?, ?, ?, ?, ?)',
      id,
      payload.studentId,
      payload.date,
      payload.status,
      payload.recordedBy,
    );
    return { id, ...payload };
  },
  list: (studentId?: string) => {
    if (studentId) {
      return all('SELECT * FROM attendance_records WHERE studentId = ? ORDER BY date DESC', studentId);
    }
    return all('SELECT * FROM attendance_records ORDER BY date DESC');
  },
};

export const examService = {
  createExam: (payload: { name: string; className: string; term: string; scheduledOn: string }) => {
    const id = randomUUID();
    run(
      'INSERT INTO exams (id, name, className, term, scheduledOn) VALUES (?, ?, ?, ?, ?)',
      id,
      payload.name,
      payload.className,
      payload.term,
      payload.scheduledOn,
    );
    return { id, ...payload };
  },
  recordResult: (payload: {
    examId: string;
    studentId: string;
    subject: string;
    marksObtained: number;
    maxMarks: number;
    grade: string;
  }) => {
    const id = randomUUID();
    run(
      `INSERT INTO exam_results (id, examId, studentId, subject, marksObtained, maxMarks, grade)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      id,
      payload.examId,
      payload.studentId,
      payload.subject,
      payload.marksObtained,
      payload.maxMarks,
      payload.grade,
    );
    return { id, ...payload };
  },
  resultsForStudent: (studentId: string) =>
    all(
      `SELECT er.*, e.name as examName, e.term
       FROM exam_results er
       JOIN exams e ON e.id = er.examId
       WHERE er.studentId = ?
       ORDER BY e.scheduledOn DESC`,
      studentId,
    ),
};

export const homeworkService = {
  create: (payload: {
    className: string;
    section?: string;
    subject: string;
    description: string;
    dueDate: string;
    assignedBy: string;
    resources?: string;
  }) => {
    const id = randomUUID();
    run(
      `INSERT INTO homework (id, className, section, subject, description, dueDate, assignedBy, resources)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      payload.className,
      payload.section,
      payload.subject,
      payload.description,
      payload.dueDate,
      payload.assignedBy,
      payload.resources,
    );
    return { id, ...payload };
  },
  list: (className?: string, section?: string) => {
    if (className) {
      return all(
        `SELECT * FROM homework WHERE className = ? AND (? IS NULL OR section = ?)
         ORDER BY dueDate DESC`,
        className,
        section ?? null,
        section ?? null,
      );
    }
    return all('SELECT * FROM homework ORDER BY dueDate DESC');
  },
};

export const resourceService = {
  addLibraryItem: (payload: {
    title: string;
    author: string;
    category?: string;
    isbn?: string;
    quantity?: number;
  }) => {
    const id = randomUUID();
    run(
      `INSERT INTO library_items (id, title, author, category, isbn, quantity)
       VALUES (?, ?, ?, ?, ?, ?)`,
      id,
      payload.title,
      payload.author,
      payload.category,
      payload.isbn,
      payload.quantity ?? 1,
    );
    return { id, ...payload };
  },
  listLibrary: () => all('SELECT * FROM library_items'),
  addTransportRoute: (payload: {
    name: string;
    driverName?: string;
    contact?: string;
    stops?: string[];
  }) => {
    const id = randomUUID();
    run(
      'INSERT INTO transport_routes (id, name, driverName, contact, stops) VALUES (?, ?, ?, ?, ?)',
      id,
      payload.name,
      payload.driverName,
      payload.contact,
      JSON.stringify(payload.stops ?? []),
    );
    return { id, ...payload };
  },
  listRoutes: () =>
    all<{ id: string; name: string; stops: string }>('SELECT * FROM transport_routes').map((route) => ({
      ...route,
      stops: route.stops ? JSON.parse(route.stops) : [],
    })),
  addHostelRoom: (payload: { name: string; capacity: number; wardenName?: string }) => {
    const id = randomUUID();
    run(
      'INSERT INTO hostel_rooms (id, name, capacity, wardenName) VALUES (?, ?, ?, ?)',
      id,
      payload.name,
      payload.capacity,
      payload.wardenName,
    );
    return { id, ...payload };
  },
  listHostelRooms: () => all('SELECT * FROM hostel_rooms'),
};

export const eventsService = {
  create: (payload: {
    title: string;
    description: string;
    eventDate: string;
    mediaUrl?: string;
    mediaType?: string;
    createdBy: string;
  }) => {
    const id = randomUUID();
    run(
      `INSERT INTO events (id, title, description, eventDate, mediaUrl, mediaType, createdBy)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      id,
      payload.title,
      payload.description,
      payload.eventDate,
      payload.mediaUrl,
      payload.mediaType,
      payload.createdBy,
    );
    return { id, ...payload };
  },
  list: () => all('SELECT * FROM events ORDER BY eventDate DESC'),
};

export const dashboardService = {
  summary: () => {
    const totalStudents = get<{ count: number }>('SELECT COUNT(*) as count FROM students')?.count ?? 0;
    const totalTeachers = get<{ count: number }>('SELECT COUNT(*) as count FROM teachers')?.count ?? 0;
    const pendingAdmissions =
      get<{ count: number }>('SELECT COUNT(*) as count FROM admissions WHERE status = ?', 'PENDING')
        ?.count ?? 0;
    const collectionsThisMonth =
      get<{ sum: number }>(
        `SELECT SUM(amount) as sum FROM fee_payments
         WHERE status = 'PAID' AND strftime('%Y-%m', createdAt) = ?`,
        dayjs().format('YYYY-MM'),
      )?.sum ?? 0;

    return {
      totals: { totalStudents, totalTeachers, pendingAdmissions, collectionsThisMonth },
      latestEvents: eventsService.list().slice(0, 3),
      feeAlerts: feeService.listPayments().filter((p) => p.status === 'PENDING').slice(0, 5),
    };
  },
  forStudent: (studentId: string) => ({
    fees: studentService.feeStatus(studentId),
    results: examService.resultsForStudent(studentId),
    homework: homeworkService.list(),
    attendance: attendanceService.list(studentId),
  }),
};

