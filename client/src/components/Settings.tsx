import React from "react";

export default function Settings() {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Admin Settings</h2>
      <p className="text-sm text-gray-500">
        Manage system preferences, theme, and account security.
      </p>

      <div className="border rounded-lg p-4 bg-gray-50 dark:bg-gray-800 space-y-4">
        <div>
          <label className="block text-sm font-medium">System Language</label>
          <select className="w-full border p-2 rounded-md bg-white dark:bg-gray-700">
            <option>English</option>
            <option>Urdu</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Notification Settings</label>
          <div className="flex gap-3 mt-2">
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked />
              Email Alerts
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" />
              Push Notifications
            </label>
          </div>
        </div>

        <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
          Save Changes
        </button>
      </div>
    </div>
  );
}
