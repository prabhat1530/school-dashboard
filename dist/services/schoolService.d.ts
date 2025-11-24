export declare const admissionsService: {
    create: (payload: {
        studentName: string;
        guardianName?: string;
        desiredClass?: string;
        notes?: string;
    }) => {
        status: string;
        studentName: string;
        guardianName?: string;
        desiredClass?: string;
        notes?: string;
        id: `${string}-${string}-${string}-${string}-${string}`;
    };
    updateStatus: (id: string, status: string) => void;
    list: () => {
        id: string;
        studentName: string;
        status: string;
        desiredClass: string;
    }[];
};
export declare const studentService: {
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
        userId?: string;
        admissionNumber: string;
        fullName: string;
        className?: string;
        section?: string;
        guardianName?: string;
        dateOfBirth?: string;
        address?: string;
        id: `${string}-${string}-${string}-${string}-${string}`;
    };
    list: () => unknown[];
    byClass: (className: string, section?: string) => unknown[];
    feeStatus: (studentId: string) => unknown[];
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
export declare const feeService: {
    upsertStructure: (payload: {
        className: string;
        term: string;
        amount: number;
        type: string;
    }) => {
        className: string;
        term: string;
        amount: number;
        type: string;
        id: string;
    };
    listStructures: () => {
        id: string;
        className: string;
        term: string;
        amount: number;
        type: string;
    }[];
    recordPayment: (payload: {
        studentId: string;
        month: string;
        amount: number;
        dueDate?: string;
        status: "PAID" | "PENDING";
        recordedBy: string;
    }) => {
        studentId: string;
        month: string;
        amount: number;
        dueDate?: string;
        status: "PAID" | "PENDING";
        recordedBy: string;
        id: `${string}-${string}-${string}-${string}-${string}`;
    };
    listPayments: (studentId?: string) => FeePaymentRecord[];
};
export declare const attendanceService: {
    record: (payload: {
        studentId: string;
        date: string;
        status: string;
        recordedBy: string;
    }) => {
        studentId: string;
        date: string;
        status: string;
        recordedBy: string;
        id: `${string}-${string}-${string}-${string}-${string}`;
    };
    list: (studentId?: string) => unknown[];
};
export declare const examService: {
    createExam: (payload: {
        name: string;
        className: string;
        term: string;
        scheduledOn: string;
    }) => {
        name: string;
        className: string;
        term: string;
        scheduledOn: string;
        id: `${string}-${string}-${string}-${string}-${string}`;
    };
    recordResult: (payload: {
        examId: string;
        studentId: string;
        subject: string;
        marksObtained: number;
        maxMarks: number;
        grade: string;
    }) => {
        examId: string;
        studentId: string;
        subject: string;
        marksObtained: number;
        maxMarks: number;
        grade: string;
        id: `${string}-${string}-${string}-${string}-${string}`;
    };
    resultsForStudent: (studentId: string) => unknown[];
};
export declare const homeworkService: {
    create: (payload: {
        className: string;
        section?: string;
        subject: string;
        description: string;
        dueDate: string;
        assignedBy: string;
        resources?: string;
    }) => {
        className: string;
        section?: string;
        subject: string;
        description: string;
        dueDate: string;
        assignedBy: string;
        resources?: string;
        id: `${string}-${string}-${string}-${string}-${string}`;
    };
    list: (className?: string, section?: string) => unknown[];
};
export declare const resourceService: {
    addLibraryItem: (payload: {
        title: string;
        author: string;
        category?: string;
        isbn?: string;
        quantity?: number;
    }) => {
        title: string;
        author: string;
        category?: string;
        isbn?: string;
        quantity?: number;
        id: `${string}-${string}-${string}-${string}-${string}`;
    };
    listLibrary: () => unknown[];
    addTransportRoute: (payload: {
        name: string;
        driverName?: string;
        contact?: string;
        stops?: string[];
    }) => {
        name: string;
        driverName?: string;
        contact?: string;
        stops?: string[];
        id: `${string}-${string}-${string}-${string}-${string}`;
    };
    listRoutes: () => {
        stops: any;
        id: string;
        name: string;
    }[];
    addHostelRoom: (payload: {
        name: string;
        capacity: number;
        wardenName?: string;
    }) => {
        name: string;
        capacity: number;
        wardenName?: string;
        id: `${string}-${string}-${string}-${string}-${string}`;
    };
    listHostelRooms: () => unknown[];
};
export declare const eventsService: {
    create: (payload: {
        title: string;
        description: string;
        eventDate: string;
        mediaUrl?: string;
        mediaType?: string;
        createdBy: string;
    }) => {
        title: string;
        description: string;
        eventDate: string;
        mediaUrl?: string;
        mediaType?: string;
        createdBy: string;
        id: `${string}-${string}-${string}-${string}-${string}`;
    };
    list: () => unknown[];
};
export declare const dashboardService: {
    summary: () => {
        totals: {
            totalStudents: number;
            totalTeachers: number;
            pendingAdmissions: number;
            collectionsThisMonth: number;
        };
        latestEvents: unknown[];
        feeAlerts: FeePaymentRecord[];
    };
    forStudent: (studentId: string) => {
        fees: unknown[];
        results: unknown[];
        homework: unknown[];
        attendance: unknown[];
    };
};
export {};
//# sourceMappingURL=schoolService.d.ts.map