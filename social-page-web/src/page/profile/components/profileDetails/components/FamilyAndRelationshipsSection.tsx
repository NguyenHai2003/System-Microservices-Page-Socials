import React, { useEffect, useState } from 'react'
import { Heart, Users, PlusCircle } from 'lucide-react'
import { useAppSelector } from '~/hooks/redux'
import { useParams } from 'react-router-dom'
import { Relationship } from '~/types/profileDetails/relationship'
import { FamilyMember } from '~/types/profileDetails/familyMember'
import { apiGetOwnProfileDetails, apiGetPublicProfileDetails } from '~/api/apiProfileDetails/apiProfileDetails'
import { apiDeleteRelationshipField, apiUpdateRelationship } from '~/api/apiProfileDetails/apiRelationship'
import {
  apiAddFamilyMember,
  apiDeleteFamilyMember,
  apiUpdateFamilyMember
} from '~/api/apiProfileDetails/apiFamilyMember'
import { RelationshipStatus } from '~/page/enums/RelationshipStatus'

type Props = {
  accessToken: string
}

const RelationshipStatusLabels: Record<RelationshipStatus, string> = {
  [RelationshipStatus.SINGLE]: 'Độc thân',
  [RelationshipStatus.IN_A_RELATIONSHIP]: 'Đang hẹn hò',
  [RelationshipStatus.ENGAGED]: 'Đã đính hôn',
  [RelationshipStatus.MARRIED]: 'Đã kết hôn',
  [RelationshipStatus.ITS_COMPLICATED]: 'Phức tạp',
  [RelationshipStatus.SEPARATED]: 'Ly thân',
  [RelationshipStatus.DIVORCED]: 'Đã ly hôn'
}

const FamilyAndRelationshipsSection: React.FC<Props> = ({ accessToken }) => {
  const { id: profileUserId } = useParams<{ id: string }>()
  const { userData } = useAppSelector((state) => state.user)
  const isOwner = !profileUserId || profileUserId === userData?.userId

  const [relationships, setRelationships] = useState<Relationship[]>([])
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([])
  const [loading, setLoading] = useState(false)

  // ===== form state =====
  const [editingRelationship, setEditingRelationship] = useState(false)
  const [relationshipForm, setRelationshipForm] = useState<Relationship | null>(null)

  const [editingFamilyIndex, setEditingFamilyIndex] = useState<number | null>(null)
  const [familyForm, setFamilyForm] = useState<FamilyMember | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      let res

      if (isOwner) {
        res = await apiGetOwnProfileDetails({ accessToken })
      } else {
        res = await apiGetPublicProfileDetails({ accessToken, userId: profileUserId })
      }

      if (res.code === 200 && res.result) {
        if (res.result.relationship) {
          setRelationships([res.result.relationship])
        }
        if (res.result.familyMember) {
          setFamilyMembers(res.result.familyMember)
        }
      }
      setLoading(false)
    }

    if (accessToken || !isOwner) {
      fetchData()
    }
  }, [accessToken, profileUserId, isOwner])

  // ===== Relationship =====
  const openRelationshipForm = (relationship?: Relationship) => {
    setRelationshipForm(
      relationship || {
        status: undefined,
        partnerName: '',
        startDate: '',
        isPublic: false
      }
    )
    setEditingRelationship(true)
  }

  const handleUpdateRelationship = async () => {
    if (!relationshipForm) return
    const res = await apiUpdateRelationship({ accessToken, request: relationshipForm })
    if (res.code === 200 && res.result) {
      setRelationships([res.result])
      setEditingRelationship(false)
      setRelationshipForm(null)
    }
  }

  const handleDeleteRelationship = async () => {
    const res = await apiDeleteRelationshipField({ accessToken })
    if (res.code === 200) {
      setRelationships([])
    }
  }

  // ===== FamilyMember =====
  const openFamilyForm = (member?: FamilyMember, index?: number) => {
    setFamilyForm(
      member || {
        userId: '',
        relationship: '',
        isPublic: false
      }
    )
    setEditingFamilyIndex(index ?? null)
  }

  const handleSaveFamilyMember = async () => {
    if (!familyForm) return
    if (editingFamilyIndex !== null) {
      // update
      const res = await apiUpdateFamilyMember({ accessToken, index: editingFamilyIndex, request: familyForm })
      if (res.code === 200 && res.result) {
        setFamilyMembers((prev) => prev.map((m, i) => (i === editingFamilyIndex ? res.result! : m)))
        setEditingFamilyIndex(null)
        setFamilyForm(null)
      }
    } else {
      // add
      const res = await apiAddFamilyMember({ accessToken, request: familyForm })
      if (res.code === 200 && res.result) {
        setFamilyMembers((prev) => [...prev, res.result!])
        setFamilyForm(null)
      }
    }
  }

  const handleDeleteFamilyMember = async (index: number) => {
    const res = await apiDeleteFamilyMember({ accessToken, index })
    if (res.code === 200 && res.result) {
      setFamilyMembers((prev) => prev.filter((_, i) => i !== index))
    }
  }

  if (loading) {
    return <div className='text-gray-500 text-sm'>Đang tải...</div>
  }

  return (
    <div className='space-y-8'>
      {/* ===== Mối quan hệ ===== */}
      <div>
        <h4 className='font-semibold text-gray-800 mb-3'>Mối quan hệ</h4>

        {/* Khi có dữ liệu và không ở trạng thái sửa */}
        {relationships.length > 0 && !editingRelationship ? (
          <div className='flex items-center gap-2 text-gray-700'>
            <Heart size={18} className='text-pink-600' />
            <span>
              {relationships[0].partnerName
                ? `${RelationshipStatusLabels[relationships[0].status!]} với ${relationships[0].partnerName}`
                : RelationshipStatusLabels[relationships[0].status!]}
            </span>

            {isOwner && (
              <>
                <button
                  className='text-blue-500 text-xs hover:underline'
                  onClick={() => openRelationshipForm(relationships[0])}
                >
                  Sửa
                </button>
                <button className='text-red-500 text-xs hover:underline' onClick={handleDeleteRelationship}>
                  Xoá
                </button>
              </>
            )}
          </div>
        ) : editingRelationship && isOwner ? (
          // Form thêm/sửa
          <div className='space-y-2'>
            <select
              className='border rounded px-2 py-1 w-full text-sm'
              value={relationshipForm?.status || ''}
              onChange={(e) =>
                setRelationshipForm({
                  ...relationshipForm!,
                  status: e.target.value as RelationshipStatus
                })
              }
            >
              <option value=''>-- Chọn trạng thái --</option>
              {Object.values(RelationshipStatus).map((value) => (
                <option key={value} value={value}>
                  {RelationshipStatusLabels[value]}
                </option>
              ))}
            </select>

            <input
              type='text'
              placeholder='Tên người kia (nếu có)'
              className='border rounded px-2 py-1 w-full text-sm'
              value={relationshipForm?.partnerName || ''}
              onChange={(e) => setRelationshipForm({ ...relationshipForm!, partnerName: e.target.value })}
            />
            <input
              type='date'
              className='border rounded px-2 py-1 w-full text-sm'
              value={relationshipForm?.startDate || ''}
              onChange={(e) => setRelationshipForm({ ...relationshipForm!, startDate: e.target.value })}
            />
            <label className='flex items-center gap-2 text-sm text-gray-600'>
              <input
                type='checkbox'
                checked={relationshipForm?.isPublic || false}
                onChange={(e) => setRelationshipForm({ ...relationshipForm!, isPublic: e.target.checked })}
              />
              Công khai
            </label>
            <div className='flex gap-2'>
              <button className='bg-pink-600 text-white text-sm px-3 py-1 rounded' onClick={handleUpdateRelationship}>
                Lưu
              </button>
              <button className='text-gray-500 text-sm' onClick={() => setEditingRelationship(false)}>
                Huỷ
              </button>
            </div>
          </div>
        ) : (
          // Khi chưa có quan hệ
          <div>
            <div className='text-gray-500 text-sm mb-2'>Chưa có mối quan hệ</div>
            {isOwner && (
              <div
                className='flex items-center gap-2 text-pink-600 cursor-pointer hover:underline'
                onClick={() => openRelationshipForm()}
              >
                <PlusCircle size={20} />
                <span>Thêm mối quan hệ</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ===== Thành viên gia đình ===== */}
      <div>
        <h4 className='font-semibold text-gray-800 mb-3'>Thành viên trong gia đình</h4>
        {familyMembers.length > 0 ? (
          <div className='space-y-2 text-gray-700'>
            {familyMembers.map((member, idx) => (
              <div key={idx} className='flex items-center gap-2'>
                <Users size={18} className='text-pink-600' />
                <span>
                  {member.userId} — {member.relationship}
                </span>
                {isOwner && (
                  <>
                    <button
                      className='text-blue-500 text-xs hover:underline'
                      onClick={() => openFamilyForm(member, idx)}
                    >
                      Sửa
                    </button>
                    <button
                      className='text-red-500 text-xs hover:underline'
                      onClick={() => handleDeleteFamilyMember(idx)}
                    >
                      Xoá
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className='text-gray-500 text-sm'>Chưa có thành viên gia đình</div>
        )}

        {isOwner && (
          <div className='mt-3 space-y-2'>
            <div
              className='flex items-center gap-2 text-pink-600 cursor-pointer hover:underline'
              onClick={() => openFamilyForm()}
            >
              <PlusCircle size={20} />
              <span>Thêm thành viên gia đình</span>
            </div>

            {familyForm && (
              <div className='space-y-2'>
                <input
                  type='text'
                  placeholder='Thành viên gia đình'
                  className='border rounded px-2 py-1 w-full text-sm'
                  value={familyForm.userId}
                  onChange={(e) => setFamilyForm({ ...familyForm, userId: e.target.value })}
                />
                <input
                  type='text'
                  placeholder='Mối quan hệ (ví dụ: Anh trai, Em gái...)'
                  className='border rounded px-2 py-1 w-full text-sm'
                  value={familyForm.relationship}
                  onChange={(e) => setFamilyForm({ ...familyForm, relationship: e.target.value })}
                />
                <label className='flex items-center gap-2 text-sm text-gray-600'>
                  <input
                    type='checkbox'
                    checked={familyForm.isPublic}
                    onChange={(e) => setFamilyForm({ ...familyForm, isPublic: e.target.checked })}
                  />
                  Công khai
                </label>
                <div className='flex gap-2'>
                  <button className='bg-pink-600 text-white text-sm px-3 py-1 rounded' onClick={handleSaveFamilyMember}>
                    {editingFamilyIndex !== null ? 'Cập nhật' : 'Thêm'}
                  </button>
                  <button
                    className='text-gray-500 text-sm'
                    onClick={() => {
                      setEditingFamilyIndex(null)
                      setFamilyForm(null)
                    }}
                  >
                    Huỷ
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default FamilyAndRelationshipsSection
