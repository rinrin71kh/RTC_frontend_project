// Teacher CRUD operations
export class TeacherCRUD {
  static async createTeacher(teacherData) {
    try {
      // Simulate API call
      console.log('Creating teacher:', teacherData);
      
      // For now, just return the data as if it was successfully created
      return {
        success: true,
        data: {
          id: `T${Date.now()}`, // Temporary ID with T prefix
          ...teacherData,
          status: 'Active',
          hire_date: new Date().toISOString().split('T')[0],
          experience_years: 0,
          created_at: new Date().toISOString()
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  static async updateTeacher(id, teacherData) {
    try {
      console.log('Updating teacher:', id, teacherData);
      return {
        success: true,
        data: {
          id,
          ...teacherData,
          updated_at: new Date().toISOString()
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  static async deleteTeacher(id) {
    try {
      console.log('Deleting teacher:', id);
      return {
        success: true,
        data: { id }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  static async getAllTeachers() {
    try {
      console.log('Getting all teachers');
      
      // Sample teacher data for development
      const sampleTeachers = [
        {
          id: 'T001',
          khmer_name: 'គ្រូ ចាន់ សុភ័ក្រ',
          latin_name: 'Chan Sopheak',
          full_name: 'គ្រូ ចាន់ សុភ័ក្រ',
          first_name: 'Sopheak',
          last_name: 'Chan',
          email: 'chan.sopheak@rtc.edu.kh',
          phone: '+855 12 345 678',
          gender: 'M',
          date_of_birth: '1985-03-15',
          department: 'ITC',
          position: 'Associate Professor',
          status: 'Active',
          hire_date: '2020-09-01',
          experience_years: 8,
          photo_url: '',
          active: true
        },
        {
          id: 'T002',
          khmer_name: 'គ្រូ លី សុវណ្ណរី',
          latin_name: 'Ly Sovanrey',
          full_name: 'គ្រូ លី សុវណ្ណរី',
          first_name: 'Sovanrey',
          last_name: 'Ly',
          email: 'ly.sovanrey@rtc.edu.kh',
          phone: '+855 12 567 890',
          gender: 'F',
          date_of_birth: '1990-07-22',
          department: 'Business',
          position: 'Lecturer',
          status: 'Active',
          hire_date: '2022-01-15',
          experience_years: 5,
          photo_url: '',
          active: true
        },
        {
          id: 'T003',
          khmer_name: 'គ្រូ ណាង យុទ្ធណា',
          latin_name: 'Neang Yuthana',
          full_name: 'គ្រូ ណាង យុទ្ធណា',
          first_name: 'Yuthana',
          last_name: 'Neang',
          email: 'neang.yuthana@rtc.edu.kh',
          phone: '+855 12 789 012',
          gender: 'M',
          date_of_birth: '1982-11-08',
          department: 'Arts',
          position: 'Professor',
          status: 'Active',
          hire_date: '2018-03-01',
          experience_years: 12,
          photo_url: '',
          active: true
        }
      ];

      return {
        success: true,
        data: sampleTeachers
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  static async getTeacher(id) {
    try {
      console.log('Getting teacher:', id);
      const result = await this.getAllTeachers();
      if (result.success) {
        const teacher = result.data.find(t => t.id === id);
        return {
          success: true,
          data: teacher
        };
      }
      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}
