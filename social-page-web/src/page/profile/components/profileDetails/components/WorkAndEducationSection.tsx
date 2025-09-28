import React, { useEffect, useState } from 'react'
import { PlusCircle, Edit, Trash2, Eye, EyeOff, Save, X } from 'lucide-react'
import { Education } from '~/types/profileDetails/education'
import { apiGetOwnProfileDetails, apiGetPublicProfileDetails } from '~/api/apiProfileDetails/apiProfileDetails'
import { apiAddEducation, apiDeleteEducation, apiUpdateEducation } from '~/api/apiProfileDetails/apiEducation'
import { Work } from '~/types/profileDetails/work'
import { apiAddWork, apiDeleteWork, apiUpdateWork } from '~/api/apiProfileDetails/apiWork'
import { useAppSelector } from '~/hooks/redux'
import { useParams } from 'react-router-dom'

type Props = {
  accessToken: string
}

const WorkAndEducationSection: React.FC<Props> = ({ accessToken }) => {
  const { id: profileUserId } = useParams<{ id: string }>()
  const { userData } = useAppSelector((state) => state.user)
  const isOwner = !profileUserId || profileUserId === userData?.userId

  const [educations, setEducations] = useState<Education[]>([])
  const [works, setWorks] = useState<Work[]>([])
  const [loading, setLoading] = useState(false)

  // Education form
  const [editingEduIndex, setEditingEduIndex] = useState<number | null>(null)
  const [eduFormData, setEduFormData] = useState<Education | null>(null)

  // Work form
  const [editingWorkIndex, setEditingWorkIndex] = useState<number | null>(null)
  const [workFormData, setWorkFormData] = useState<Work | null>(null)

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
        if (res.result.education) setEducations(res.result.education)
        if (res.result.work) setWorks(res.result.work)
      }

      setLoading(false)
    }

    if (accessToken || !isOwner) {
      fetchData()
    }
  }, [accessToken, profileUserId, isOwner])

  // ===== Education =====
  const openEduForm = (edu?: Education, index?: number) => {
    setEduFormData(
      edu || {
        schoolName: '',
        major: '',
        startYear: new Date().getFullYear(),
        endYear: undefined,
        graduate: false,
        description: '',
        isPublic: true
      }
    )
    setEditingEduIndex(index ?? null)
  }

  const handleEduSave = async () => {
    if (!eduFormData) return
    if (editingEduIndex === null) {
      const res = await apiAddEducation({ accessToken, request: eduFormData })
      if (res.code === 200 && res.result) {
        setEducations((prev) => [...prev, res.result])
      }
    } else {
      const res = await apiUpdateEducation({ accessToken, index: editingEduIndex, request: eduFormData })
      if (res.code === 200 && res.result) {
        setEducations((prev) => prev.map((e, i) => (i === editingEduIndex ? res.result! : e)))
      }
    }
    setEduFormData(null)
    setEditingEduIndex(null)
  }

  const handleEduDelete = async (index: number) => {
    const oldData = educations[index]
    setEducations((prev) => prev.filter((_, i) => i !== index))
    const res = await apiDeleteEducation({ accessToken, index })
    if (!(res.code === 200 && res.result)) {
      setEducations((prev) => {
        const copy = [...prev]
        copy.splice(index, 0, oldData)
        return copy
      })
    }
  }

  // ===== Work =====
  const openWorkForm = (work?: Work, index?: number) => {
    setWorkFormData(
      work || {
        company: '',
        position: '',
        startDate: '',
        endDate: '',
        description: '',
        isPublic: true
      }
    )
    setEditingWorkIndex(index ?? null)
  }

  const handleWorkSave = async () => {
    if (!workFormData) return
    if (editingWorkIndex === null) {
      const res = await apiAddWork({ accessToken, request: workFormData })
      if (res.code === 200 && res.result) {
        setWorks((prev) => [...prev, res.result])
      }
    } else {
      const res = await apiUpdateWork({ accessToken, index: editingWorkIndex, request: workFormData })
      if (res.code === 200 && res.result) {
        setWorks((prev) => prev.map((w, i) => (i === editingWorkIndex ? res.result! : w)))
      }
    }
    setWorkFormData(null)
    setEditingWorkIndex(null)
  }

  const handleWorkDelete = async (index: number) => {
    const oldData = works[index]
    setWorks((prev) => prev.filter((_, i) => i !== index))
    const res = await apiDeleteWork({ accessToken, index })
    if (!(res.code === 200 && res.result)) {
      setWorks((prev) => {
        const copy = [...prev]
        copy.splice(index, 0, oldData)
        return copy
      })
    }
  }

  return (
    <div className='space-y-6'>
      {/* Công việc */}
      <div>
        <h4 className='font-semibold text-gray-800 mb-2'>Công việc</h4>
        <div
          className='flex items-center gap-2 text-pink-600 cursor-pointer hover:underline mb-3'
          onClick={() => openWorkForm()}
        >
          <PlusCircle size={20} />
          <span>Thêm nơi làm việc</span>
        </div>

        {loading && (
          <div className='space-y-3'>
            {[1, 2].map((i) => (
              <div key={i} className='flex items-start gap-3 border p-3 rounded-lg animate-pulse'>
                <div className='w-10 h-10 bg-gray-300 rounded-full' />
                <div className='flex-1 space-y-2'>
                  <div className='h-4 bg-gray-300 rounded w-1/3' />
                  <div className='h-3 bg-gray-200 rounded w-1/4' />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && works.length === 0 && <p className='text-sm text-gray-500'>Chưa có thông tin công việc</p>}

        <div className='space-y-3'>
          {works.map((work, idx) => (
            <div key={idx} className='flex items-start gap-3 border p-3 rounded-lg'>
              <img src='https://via.placeholder.com/40' alt='company' className='w-10 h-10 rounded-full object-cover' />
              <div className='flex-1'>
                <p className='flex items-center gap-2'>
                  Làm việc tại <span className='font-medium'>{work.company}</span>
                  {work.isPublic ? (
                    <Eye className='text-green-500' size={16} />
                  ) : (
                    <EyeOff className='text-gray-400' size={16} />
                  )}
                </p>

                {work.position && <p className='text-sm text-gray-600'>Vị trí: {work.position}</p>}
                <p className='text-sm text-gray-600'>Mô tả: {work.description}</p>
                <p className='text-sm text-gray-500'>
                  {work.startDate} - {work.endDate || 'Hiện tại'}
                </p>
              </div>
              <div className='flex items-center gap-2'>
                <button className='text-blue-500 hover:text-blue-700' onClick={() => openWorkForm(work, idx)}>
                  <Edit size={18} />
                </button>
                <button className='text-red-500 hover:text-red-700' onClick={() => handleWorkDelete(idx)}>
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {workFormData && (
          <div className='mt-4 border p-4 rounded-lg space-y-3'>
            <input
              className='border p-2 w-full rounded'
              placeholder='Tên công ty'
              value={workFormData.company || ''}
              onChange={(e) => setWorkFormData({ ...workFormData, company: e.target.value })}
            />
            <input
              className='border p-2 w-full rounded'
              placeholder='Vị trí'
              value={workFormData.position || ''}
              onChange={(e) => setWorkFormData({ ...workFormData, position: e.target.value })}
            />
            <div className='flex gap-2'>
              <input
                type='date'
                className='border p-2 rounded w-1/2'
                value={workFormData.startDate || ''}
                onChange={(e) => setWorkFormData({ ...workFormData, startDate: e.target.value })}
              />
              <input
                type='date'
                className='border p-2 rounded w-1/2'
                value={workFormData.endDate || ''}
                onChange={(e) => setWorkFormData({ ...workFormData, endDate: e.target.value })}
              />
            </div>
            <textarea
              className='border p-2 w-full rounded'
              placeholder='Mô tả'
              value={workFormData.description || ''}
              onChange={(e) => setWorkFormData({ ...workFormData, description: e.target.value })}
            />
            <div
              className='flex items-center gap-2 cursor-pointer'
              onClick={() => setWorkFormData({ ...workFormData, isPublic: !workFormData.isPublic })}
            >
              {workFormData.isPublic ? (
                <Eye className='text-green-500' size={18} />
              ) : (
                <EyeOff className='text-gray-400' size={18} />
              )}
              <span>{workFormData.isPublic ? 'Công khai' : 'Riêng tư'}</span>
            </div>
            <div className='flex gap-2'>
              <button
                className='bg-blue-500 text-white px-3 py-1 rounded flex items-center gap-1'
                onClick={handleWorkSave}
              >
                <Save size={16} /> Lưu
              </button>
              <button
                className='bg-gray-300 px-3 py-1 rounded flex items-center gap-1'
                onClick={() => {
                  setWorkFormData(null)
                  setEditingWorkIndex(null)
                }}
              >
                <X size={16} /> Hủy
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Học vấn */}
      <div>
        <h4 className='font-semibold text-gray-800 mb-2'>Học vấn</h4>
        <div
          className='flex items-center gap-2 text-pink-600 cursor-pointer hover:underline mb-3'
          onClick={() => openEduForm()}
        >
          <PlusCircle size={20} />
          <span>Thêm trường cao đẳng/đại học</span>
        </div>

        {loading && (
          <div className='space-y-3'>
            {[1, 2, 3].map((i) => (
              <div key={i} className='flex items-start gap-3 border p-3 rounded-lg animate-pulse'>
                <div className='w-10 h-10 bg-gray-300 rounded-full' />
                <div className='flex-1 space-y-2'>
                  <div className='h-4 bg-gray-300 rounded w-1/3' />
                  <div className='h-3 bg-gray-200 rounded w-1/4' />
                  <div className='h-3 bg-gray-200 rounded w-1/5' />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && educations.length === 0 && <p className='text-sm text-gray-500'>Chưa có thông tin học vấn</p>}

        <div className='space-y-3'>
          {educations.map((edu, idx) => (
            <div key={idx} className='flex items-start gap-3 border p-3 rounded-lg'>
              <img src='https://via.placeholder.com/40' alt='school' className='w-10 h-10 rounded-full object-cover' />
              <div className='flex-1'>
                <p className='flex items-center gap-2'>
                  Học tại <span className='font-medium'>{edu.schoolName}</span>
                  {edu.isPublic ? (
                    <Eye className='text-green-500' size={16} />
                  ) : (
                    <EyeOff className='text-gray-400' size={16} />
                  )}
                </p>
                {edu.major && <p className='text-sm text-gray-600'>Ngành: {edu.major}</p>}
                <p className='text-sm text-gray-600'>Mô tả: {edu.description}</p>
                <p className='text-sm text-gray-500'>
                  {edu.startYear} - {edu.endYear || 'Hiện tại'}
                </p>
                {typeof edu.graduate === 'boolean' && (
                  <p className='text-sm'>
                    {edu.graduate ? (
                      <span className='text-green-600 font-medium'>Đã tốt nghiệp</span>
                    ) : (
                      <span className='text-orange-500 font-medium'>Chưa tốt nghiệp</span>
                    )}
                  </p>
                )}
              </div>
              <div className='flex items-center gap-2'>
                <button className='text-blue-500 hover:text-blue-700' onClick={() => openEduForm(edu, idx)}>
                  <Edit size={18} />
                </button>
                <button className='text-red-500 hover:text-red-700' onClick={() => handleEduDelete(idx)}>
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {eduFormData && (
          <div className='mt-4 border p-4 rounded-lg space-y-3'>
            <input
              className='border p-2 w-full rounded'
              placeholder='Tên trường'
              value={eduFormData.schoolName || ''}
              onChange={(e) => setEduFormData({ ...eduFormData, schoolName: e.target.value })}
            />
            <input
              className='border p-2 w-full rounded'
              placeholder='Chuyên ngành'
              value={eduFormData.major || ''}
              onChange={(e) => setEduFormData({ ...eduFormData, major: e.target.value })}
            />
            <div className='flex gap-2'>
              <input
                type='number'
                className='border p-2 rounded w-1/2'
                placeholder='Năm bắt đầu'
                value={eduFormData.startYear || ''}
                onChange={(e) => setEduFormData({ ...eduFormData, startYear: Number(e.target.value) })}
              />
              <input
                type='number'
                className='border p-2 rounded w-1/2'
                placeholder='Năm kết thúc'
                value={eduFormData.endYear || ''}
                onChange={(e) => setEduFormData({ ...eduFormData, endYear: Number(e.target.value) })}
              />
            </div>
            <div
              className='flex items-center gap-2 cursor-pointer'
              onClick={() => setEduFormData({ ...eduFormData, graduate: !eduFormData.graduate })}
            >
              <input type='checkbox' checked={eduFormData.graduate || false} readOnly />
              <span>{eduFormData.graduate ? 'Đã tốt nghiệp' : 'Chưa tốt nghiệp'}</span>
            </div>

            <textarea
              className='border p-2 w-full rounded'
              placeholder='Mô tả'
              value={eduFormData.description || ''}
              onChange={(e) => setEduFormData({ ...eduFormData, description: e.target.value })}
            />
            <div
              className='flex items-center gap-2 cursor-pointer'
              onClick={() => setEduFormData({ ...eduFormData, isPublic: !eduFormData.isPublic })}
            >
              {eduFormData.isPublic ? (
                <Eye className='text-green-500' size={18} />
              ) : (
                <EyeOff className='text-gray-400' size={18} />
              )}
              <span>{eduFormData.isPublic ? 'Công khai' : 'Riêng tư'}</span>
            </div>
            <div className='flex gap-2'>
              <button
                className='bg-blue-500 text-white px-3 py-1 rounded flex items-center gap-1'
                onClick={handleEduSave}
              >
                <Save size={16} /> Lưu
              </button>
              <button
                className='bg-gray-300 px-3 py-1 rounded flex items-center gap-1'
                onClick={() => {
                  setEduFormData(null)
                  setEditingEduIndex(null)
                }}
              >
                <X size={16} /> Hủy
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default WorkAndEducationSection
