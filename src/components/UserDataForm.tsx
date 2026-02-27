import type { UserData } from "../types/search";

interface UserDataFormProps {
  data: UserData;
  onChange: (data: UserData) => void;
}

export function UserDataForm({ data, onChange }: UserDataFormProps) {
  const handleChange = (field: keyof UserData, value: string) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 space-y-4">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
        Your Information
      </h2>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          University
        </label>
        <input
          type="text"
          value={data.university}
          onChange={(e) => handleChange("university", e.target.value)}
          placeholder="e.g., Stanford University"
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Year Graduated
        </label>
        <input
          type="text"
          value={data.yearGraduated}
          onChange={(e) => handleChange("yearGraduated", e.target.value)}
          placeholder="e.g., 2024"
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Current Company
        </label>
        <input
          type="text"
          value={data.company}
          onChange={(e) => handleChange("company", e.target.value)}
          placeholder="e.g., Google"
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
    </div>
  );
}
