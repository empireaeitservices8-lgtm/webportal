import React from "react";

export function DataTable({
  headers,
  children,
}: {
  headers: string[];
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-[#E1E9E4] text-[#77827C] uppercase">
            {headers.map((h) => (
              <th key={h} className="py-2.5 pr-4 font-bold whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E1E9E4]">{children}</tbody>
      </table>
    </div>
  );
}

