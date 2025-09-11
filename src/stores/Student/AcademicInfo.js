import api from "@/stores/apis/axios";

// ✅ Fetch academic info (groups, program duration, etc.)
export async function getAcademicInfo() {
  try {
    const response = await api.get("/auth/get_detail_user");
    return response.data;
  } catch (error) {
    console.error("Error fetching academic info:", error);
    throw error;
  }
} 
 