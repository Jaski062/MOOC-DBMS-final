export const API_BASE_URL = 'http://localhost:3001';

export const api = {
  auth: {
    register: async (data: { email: string; password: string; name: string; phone: string; role?: string }) => {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return response.json();
    },
    login: async (data: { email: string; password: string }) => {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return response.json();
    }
  },
  courses: {
    getAll: async () => {
      const response = await fetch(`${API_BASE_URL}/courses`);
      return response.json();
    },
    getById: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/courses/${id}`);
      return response.json();
    },
    add: async (courseData: any) => {
      const response = await fetch(`${API_BASE_URL}/courses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(courseData),
      });
      return response.json();
    },
    update: async (id: string, courseData: any) => {
      const response = await fetch(`${API_BASE_URL}/courses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(courseData),
      });
      return response.json();
    },
    delete: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/courses/${id}`, {
        method: 'DELETE'
      });
      return response.json();
    }
  },
  enrollments: {
    getAll: async () => {
      const response = await fetch(`${API_BASE_URL}/enrollments`);
      return response.json();
    },
    create: async (userId: number, courseId: string) => {
      const response = await fetch(`${API_BASE_URL}/enrollments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, courseId }),
      });
      return response.json();
    },
    update: async (id: string | number, data: { progress: number; status?: string }) => {
      const response = await fetch(`${API_BASE_URL}/enrollments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return response.json();
    },
    delete: async (id: string | number) => {
      const response = await fetch(`${API_BASE_URL}/enrollments/${id}`, {
        method: 'DELETE'
      });
      return response.json();
    }
  },
  payments: {
    createOrder: async (courseId: string) => {
      const response = await fetch(`${API_BASE_URL}/payments/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId }),
      });
      return response.json();
    },
    verifyPayment: async (paymentData: any) => {
      const response = await fetch(`${API_BASE_URL}/payments/verify-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentData),
      });
      return response.json();
    }
  }
};
