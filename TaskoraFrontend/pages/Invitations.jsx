import React, { useState, useEffect } from 'react';
import { invitationAPI } from '../src/services/api';

const Invitations = () => {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(null);

  useEffect(() => {
    fetchInvitations();
    // Refresh every 5 seconds to see new invitations
    const interval = setInterval(fetchInvitations, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchInvitations = async () => {
    try {
      setLoading(true);
      console.log('Fetching invitations...');
      const response = await invitationAPI.getMyInvitations();
      console.log('Invitations response:', response.data);
      setInvitations(response.data.data || []);
      setError('');
    } catch (err) {
      console.error('Error fetching invitations:', err);
      setError(err.response?.data?.message || 'Failed to fetch invitations');
      setInvitations([]);
    } finally {
      setLoading(false);
    }
  };

  const acceptInvitation = async (invitationId) => {
    try {
      setProcessing(invitationId);
      console.log('Accepting invitation:', invitationId);
      
      await invitationAPI.acceptInvitation(invitationId);
      
      setInvitations(invitations.filter(inv => inv._id !== invitationId));
      alert('✅ Invitation accepted! You are now a team member.');
    } catch (err) {
      console.error('Error accepting invitation:', err);
      alert(err.response?.data?.message || 'Failed to accept invitation');
    } finally {
      setProcessing(null);
    }
  };

  const rejectInvitation = async (invitationId) => {
    try {
      setProcessing(invitationId);
      console.log('Rejecting invitation:', invitationId);
      
      await invitationAPI.rejectInvitation(invitationId);
      
      setInvitations(invitations.filter(inv => inv._id !== invitationId));
      alert('❌ Invitation rejected.');
    } catch (err) {
      console.error('Error rejecting invitation:', err);
      alert(err.response?.data?.message || 'Failed to reject invitation');
    } finally {
      setProcessing(null);
    }
  };

  if (loading && invitations.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading invitations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">📬 Team Invitations</h1>
          <p className="text-gray-600">Accept or reject project invitations from team leads</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {invitations.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-500 text-lg mb-2">📭 No pending invitations</p>
            <p className="text-gray-400">You'll see project invitations here when team leads add you</p>
          </div>
        ) : (
          <div className="space-y-4">
            {invitations.map((invitation) => (
              <div
                key={invitation._id}
                className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500 hover:shadow-lg transition"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {invitation.project?.title || 'Project'}
                    </h3>
                    <p className="text-gray-600 mb-2">
                      {invitation.project?.description || 'No description provided'}
                    </p>
                    <div className="flex items-center gap-4 mb-3">
                      <p className="text-sm text-gray-600">
                        🤝 Invited by: <span className="font-medium">{invitation.invitedBy?.fullName || 'Unknown'}</span>
                      </p>
                      <p className="text-sm text-gray-600">
                        📧 {invitation.invitedBy?.email || 'No email'}
                      </p>
                    </div>
                    <p className="text-xs text-gray-400">
                      Invited on: {new Date(invitation.createdAt).toLocaleDateString()} at {new Date(invitation.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="flex gap-3 ml-4">
                    <button
                      onClick={() => acceptInvitation(invitation._id)}
                      disabled={processing === invitation._id}
                      className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {processing === invitation._id ? '⏳ Accepting...' : '✅ Accept'}
                    </button>
                    <button
                      onClick={() => rejectInvitation(invitation._id)}
                      disabled={processing === invitation._id}
                      className="px-6 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {processing === invitation._id ? '⏳ Rejecting...' : '❌ Reject'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Refresh Button */}
        <div className="mt-8 text-center">
          <button
            onClick={fetchInvitations}
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? '⏳ Refreshing...' : '🔄 Refresh Invitations'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Invitations;
