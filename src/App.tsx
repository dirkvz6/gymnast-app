import { useEffect, useState } from 'react';
import { Users, Plus, X } from 'lucide-react';
import { supabase } from './lib/supabase';
import { MemberForm } from './components/MemberForm';
import { MemberList } from './components/MemberList';
import type { Database } from './lib/database.types';

type Member = Database['public']['Tables']['members']['Row'];
type MemberInsert = Database['public']['Tables']['members']['Insert'];

function App() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    try {
      const { data, error } = await supabase
        .from('members')
        .select('*')
        .order('surname', { ascending: true });

      if (error) throw error;
      setMembers(data || []);
    } catch (error) {
      console.error('Error loading members:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (memberData: MemberInsert) => {
    const { error } = await supabase.from('members').insert([memberData]);

    if (error) throw error;

    await loadMembers();
    setShowForm(false);
  };

  const handleUpdateMember = async (memberData: MemberInsert) => {
    if (!editingMember) return;

    const { error } = await supabase
      .from('members')
      .update(memberData)
      .eq('id', editingMember.id);

    if (error) throw error;

    await loadMembers();
    setEditingMember(null);
    setShowForm(false);
  };

  const handleDeleteMember = async (id: string) => {
    const { error } = await supabase.from('members').delete().eq('id', id);

    if (error) {
      console.error('Error deleting member:', error);
      return;
    }

    await loadMembers();
  };

  const handleEdit = (member: Member) => {
    setEditingMember(member);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingMember(null);
  };

  const filteredMembers = members.filter(
    (member) =>
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.surname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.school.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-3 rounded-lg">
                <Users className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Member Management</h1>
                <p className="text-gray-600">
                  {members.length} {members.length === 1 ? 'member' : 'members'} registered
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg"
            >
              {showForm ? <X size={20} /> : <Plus size={20} />}
              {showForm ? 'Cancel' : 'Add Member'}
            </button>
          </div>

          {!showForm && (
            <div className="mb-6">
              <input
                type="text"
                placeholder="Search by name, email, or school..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
              />
            </div>
          )}
        </div>

        {showForm && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {editingMember ? 'Edit Member' : 'Add New Member'}
            </h2>
            <MemberForm
              member={editingMember || undefined}
              onSubmit={editingMember ? handleUpdateMember : handleAddMember}
              onCancel={handleCancel}
            />
          </div>
        )}

        <MemberList
          members={filteredMembers}
          onEdit={handleEdit}
          onDelete={handleDeleteMember}
        />
      </div>
    </div>
  );
}

export default App;
