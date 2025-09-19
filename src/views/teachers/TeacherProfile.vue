<template>
  <div class="page">
    <div class="card">
      <!-- Header -->
      <div class="header">
        <img :src="profile.photo" alt="avatar" class="avatar" />
        <div class="header-text">
          <h1 class="name">{{ profile.name }}</h1>
          <p class="role">{{ profile.role }}</p>
        </div>
      </div>

      <!-- Content -->
      <div class="content">
        <!-- Personal Info -->
        <section class="personal">
          <h2>Personal Information</h2>
          <div class="rows">
            <div class="row">
              <label class="label">FULL NAME</label>
              <div class="field">{{ profile.fullName }}</div>
            </div>
            <div class="row">
              <label class="label">ID</label>
              <div class="field">{{ profile.id }}</div>
            </div>
            <div class="row">
              <label class="label">DATE OF BIRTH</label>
              <div class="field">{{ profile.dob }}</div>
            </div>
            <div class="row">
              <label class="label">GENDER</label>
              <div class="field">{{ profile.gender }}</div>
            </div>
            <div class="row">
              <label class="label">ADDRESS</label>
              <div class="field">{{ profile.address }}</div>
            </div>
            <div class="row">
              <label class="label">EMAIL ADDRESS</label>
              <div class="field">{{ profile.email }}</div>
            </div>
            <div class="row">
              <label class="label">TELEPHONE</label>
              <div class="field">{{ profile.phone }}</div>
            </div>
          </div>
        </section>

        <!-- Academic Info -->
        <section class="academic">
          <h2>Academic Information</h2>

          <!-- Header row like in your image -->
          <div class="subject-header">
            <label>SUBJECT</label>
            <label>EXPERIENCE</label>
          </div>

          <div class="subjects">
            <div
              class="subject-row"
              v-for="(s, idx) in subjects"
              :key="idx"
            >
              <div class="subject-pill">{{ s.subject }}</div>
              <div class="exp-pill">{{ s.experience }}</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "TeacherProfile",
  data() {
    return {
      profile: {
        photo: "https://i.pravatar.cc/300?img=5",
        name: "John Doooooooooooe",
        role: "Medical • 2nd Year Student",
        fullName: "John Doe",
        id: "e20211111",
        dob: "20-July-2005",
        gender: "Male",
        address: "St 123, N0 50Z",
        email: "JohnDonut@gmail.com",
        phone: "+855 123-456-789"
      },
      subjects: [
        { subject: "Physics", experience: "2 years" },
        { subject: "Maths", experience: "2 years" },
        { subject: "Geography", experience: "2 years" },
        { subject: "Biology", experience: "2 years" },
        { subject: "History", experience: "2 years" },
        { subject: "Chemistry", experience: "2 years" },
        { subject: "English", experience: "2 years" }
      ]
    };
  }
};
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #f1f1f1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;
}
.card {
  width: 100%;
  max-width: 980px;
  background: #e8e8e8;
  border-radius: 18px;
  padding: 28px;
  box-shadow: 0 6px 18px rgba(0,0,0,0.06);
}
.header {
  display: flex;
  gap: 20px;
  align-items: center;
  margin-bottom: 10px;
}
.avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 6px solid white;
  box-shadow: 0 6px 18px rgba(0,0,0,0.12);
}
.header-text .name {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  color: #111;
}
.header-text .role {
  margin-top: 6px;
  color: #666;
}
.content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  margin-top: 14px;
}
.personal h2,
.academic h2 {
  margin: 0 0 12px 0;
  font-size: 18px;
  font-weight: 600;
  color: #222;
}
.rows .row {
  margin-bottom: 14px;
}
.label {
  font-size: 12px;
  color: #757575;
  display: block;
  margin-bottom: 6px;
  letter-spacing: 0.6px;
}
.field {
  background: white;
  border-radius: 999px;
  padding: 10px 16px;
  box-shadow: inset 0 -1px 0 rgba(0,0,0,0.03);
  width: 340px;
  max-width: 100%;
  color: #111;
}
/* Academic section */
.subject-header {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #555;
  font-weight: 600;
  margin-bottom: 8px;
  padding: 0 6px;
}
.subjects .subject-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
}
.subject-pill {
  flex: 1;
  background: white;
  border-radius: 999px;
  padding: 10px 16px;
  max-width: 65%;
  box-sizing: border-box;
}
.exp-pill {
  width: 140px;
  text-align: center;
  background: white;
  border-radius: 999px;
  padding: 10px 16px;
  box-sizing: border-box;
}
@media (max-width: 900px) {
  .content {
    grid-template-columns: 1fr;
  }
  .field {
    width: 100%;
  }
  .exp-pill {
    width: 120px;
  }
}
</style>
