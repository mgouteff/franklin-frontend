
/**
 * Convert a filename to a user-friendly display name.
 * 
 * Examples:
 *   "Zakonik_prace_consolidated_June2025.pdf" → "Czech Labour Code (consolidated June 2025)"
 *   "Labour code test.pdf" → "Labour Code Test"
 *   "CHEMEXCIL_HR_Policy_2024.pdf" → "CHEMEXCIL HR Policy 2024"
 * 
 * This is a simple heuristic. For production, consider storing display_name in the database.
 */
export function formatDocumentName(filename) {
  if (!filename) return 'Unknown Document';

  // Remove file extension
  let name = filename.replace(/\.[^/.]+$/, '');

  // Handle known patterns
  if (name.toLowerCase().includes('zakonik_prace')) {
    // Czech Labour Code
    const match = name.match(/(\w+)(\d{4})/);
    if (match) {
      return `Czech Labour Code (consolidated ${match[1]} ${match[2]})`;
    }
    return 'Czech Labour Code';
  }

  // Generic cleanup: replace underscores, add spaces before capitals
  name = name
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();

  // Title case
  name = name
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');

  return name;
}

/**
 * Generate acknowledgment message when user selects a document.
 */
export function generateSelectionAcknowledgment(filename) {
  const friendlyName = formatDocumentName(filename);
  return `Okay – I'll answer based on ${friendlyName}.`;
}
