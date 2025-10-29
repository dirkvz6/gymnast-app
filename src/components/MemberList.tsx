import { Edit2, Trash2, Mail, Phone } from 'lucide-react';
import type { Database } from '../lib/database.types';

type Member = Database['public']['Tables']['members']['Row'];

interface MemberListProps {
  members: Member[];
  onEdit: (member: Member) => void;
  onDelete: (id: string) => void;
}

export function MemberList({ members, onEdit, onDelete }: MemberListProps) {
  if (members.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
        <p className="text-gray-500">No members yet. Add your first member to get started!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {members.map((member) => (
        <div
          key={member.id}
          className="bg-white rounded-lg border border-gray-200 p-5 hover:shadow-lg transition-shadow"
        >
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {member.name} {member.surname}
              </h3>
              <p className="text-sm text-gray-500">{member.age} years old</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onEdit(member)}
                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                title="Edit member"
              >
                <Edit2 size={18} />
              </button>
              <button
                onClick={() => {
                  if (window.confirm(`Are you sure you want to delete ${member.name} ${member.surname}?`)) {
                    onDelete(member.id);
                  }
                }}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                title="Delete member"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>

          <div className="space-y-2 mb-3">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Mail size={16} />
              <a href={`mailto:${member.email}`} className="hover:text-blue-600">
                {member.email}
              </a>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Phone size={16} />
              <a href={`tel:${member.cell_number}`} className="hover:text-blue-600">
                {member.cell_number}
              </a>
            </div>
            <div className="text-sm text-gray-600">
              <span className="font-medium">School:</span> {member.school}
            </div>
          </div>

          {member.notes && (
            <div className="pt-3 border-t border-gray-200">
              <p className="text-sm text-gray-700 line-clamp-3">{member.notes}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
