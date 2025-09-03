/**
 * Date utility functions for handling different date formats
 */

/**
 * Converts various date formats to yyyy-MM-dd format for API submission
 * @param {string|Date} dateInput - Date in various formats (dd/mm/yyyy, dd-mm-yyyy, yyyy-mm-dd, Date object)
 * @returns {string|null} - Date in yyyy-MM-dd format or null if invalid
 */
export function convertToApiDateFormat(dateInput) {
  if (!dateInput) return null;
  
  let date;
  
  if (dateInput instanceof Date) {
    date = dateInput;
  } else if (typeof dateInput === 'string') {
    // Handle dd/mm/yyyy format
    if (dateInput.includes('/')) {
      const parts = dateInput.split('/');
      if (parts.length === 3) {
        const day = parts[0].padStart(2, '0');
        const month = parts[1].padStart(2, '0');
        const year = parts[2];
        date = new Date(year, month - 1, day); // month is 0-indexed
      } else {
        return null;
      }
    }
    // Handle dd-mm-yyyy format or yyyy-mm-dd format
    else if (dateInput.includes('-')) {
      const parts = dateInput.split('-');
      if (parts.length === 3) {
        if (parts[0].length === 4) {
          // Already in yyyy-mm-dd format
          date = new Date(dateInput);
        } else {
          // dd-mm-yyyy format
          const day = parts[0].padStart(2, '0');
          const month = parts[1].padStart(2, '0');
          const year = parts[2];
          date = new Date(year, month - 1, day);
        }
      } else {
        return null;
      }
    }
    // Try to parse as-is
    else {
      date = new Date(dateInput);
    }
  } else {
    return null;
  }
  
  // Check if date is valid
  if (isNaN(date.getTime())) {
    return null;
  }
  
  // Convert to yyyy-MM-dd format
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  
  return `${year}-${month}-${day}`;
}

/**
 * Formats a date for display in dd/mm/yyyy format
 * @param {string|Date} dateInput - Date in various formats
 * @returns {string} - Date in dd/mm/yyyy format or original input if invalid
 */
export function formatDateForDisplay(dateInput) {
  if (!dateInput) return '';
  
  try {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    
    if (isNaN(date.getTime())) {
      return dateInput;
    }
    
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    
    return `${day}/${month}/${year}`;
  } catch (error) {
    return dateInput;
  }
}

/**
 * Validates if a date is not in the future
 * @param {string|Date} dateInput - Date to validate
 * @returns {boolean} - True if date is valid and not in future
 */
export function isValidPastDate(dateInput) {
  if (!dateInput) return false;
  
  try {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    
    if (isNaN(date.getTime())) {
      return false;
    }
    
    return date <= new Date();
  } catch (error) {
    return false;
  }
}

/**
 * Formats a date for HTML date input (yyyy-MM-dd)
 * @param {string|Date} dateInput - Date in various formats
 * @returns {string} - Date in yyyy-MM-dd format for HTML input
 */
export function formatDateForInput(dateInput) {
  return convertToApiDateFormat(dateInput) || '';
}
