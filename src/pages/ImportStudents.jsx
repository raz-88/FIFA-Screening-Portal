import { useRef, useState } from 'react'
import * as XLSX from 'xlsx'
import { FileSpreadsheet, FileUp, Upload, UserPlus } from 'lucide-react'
import { importStudents } from '../services/studentService'

const headerAliases = {
  name: ['name', 'student name', 'full name'],
  registrationId: ['registration', 'registration number', 'registration no', 'registration id', 'registration number.'],
  mobile: ['mobile', 'mobile no', 'mobile number', 'phone', 'phone number'],
  hostel: ['hostel', 'hostel name'],
}
const normaliseHeader = (value) => String(value || '').trim().toLowerCase().replace(/[._-]+/g, ' ').replace(/\s+/g, ' ')
const cleanValue = (value) => String(value ?? '').trim()

function mapRows(rows) {
  if (!rows.length) return { students: [], errors: ['The selected sheet has no data rows.'] }
  const columns = Object.keys(rows[0]).reduce((mapped, header) => {
    const field = Object.entries(headerAliases).find(([, aliases]) => aliases.includes(normaliseHeader(header)))?.[0]
    if (field) mapped[field] = header
    return mapped
  }, {})
  const missing = Object.keys(headerAliases).filter((field) => !columns[field])
  if (missing.length) return { students: [], errors: [`Missing required column${missing.length > 1 ? 's' : ''}: ${missing.map((field) => ({ registrationId: 'Registration Number', mobile: 'Mobile No.' }[field] || field[0].toUpperCase() + field.slice(1))).join(', ')}.`] }
  const students = []
  const errors = []
  const registrations = new Set()
  rows.forEach((row, index) => {
    const student = Object.fromEntries(Object.entries(columns).map(([field, header]) => [field, cleanValue(row[header])]))
    if (!Object.values(student).some(Boolean)) return
    const missingFields = Object.entries(student).filter(([, value]) => !value).map(([field]) => field)
    if (missingFields.length) { errors.push(`Row ${index + 2}: ${missingFields.join(', ')} ${missingFields.length === 1 ? 'is' : 'are'} required.`); return }
    if (registrations.has(student.registrationId)) { errors.push(`Row ${index + 2}: duplicate registration number ${student.registrationId} in this file.`); return }
    registrations.add(student.registrationId)
    students.push(student)
  })
  return { students, errors }
}

export default function ImportStudents() {
  const fileInput = useRef(null)
  const [fileName, setFileName] = useState('')
  const [students, setStudents] = useState([])
  const [errors, setErrors] = useState([])
  const [status, setStatus] = useState(null)
  const [importing, setImporting] = useState(false)
  const [showManual, setShowManual] = useState(false)
  const [manual, setManual] = useState({ name: '', registrationId: '', mobile: '', hostel: '' })

  const selectFile = async (event) => {
    const file = event.target.files?.[0]
    setStatus(null); setStudents([]); setErrors([]); setFileName(file?.name || '')
    if (!file) return
    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' })
      const rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: '', raw: false })
      const result = mapRows(rows)
      setStudents(result.students); setErrors(result.errors)
    } catch { setErrors(['The file could not be read. Upload a valid .xlsx, .xls, or .csv file.']) }
  }
  const saveRows = async (rows, onSuccess) => {
    setImporting(true); setStatus(null)
    try {
      const result = await importStudents(rows)
      setStatus({ type: 'success', message: `${result.created} student${result.created === 1 ? '' : 's'} added and ${result.updated} existing student${result.updated === 1 ? '' : 's'} updated.` })
      onSuccess?.()
    } catch (error) { setStatus({ type: 'error', message: error.message || 'Unable to save students. Please try again.' }) } finally { setImporting(false) }
  }
  const upload = () => { if (students.length && !errors.length) saveRows(students, () => { setStudents([]); setFileName(''); if (fileInput.current) fileInput.current.value = '' }) }
  const submitManual = (event) => { event.preventDefault(); saveRows([{ ...manual, name: cleanValue(manual.name), registrationId: cleanValue(manual.registrationId), mobile: cleanValue(manual.mobile), hostel: cleanValue(manual.hostel) }], () => { setManual({ name: '', registrationId: '', mobile: '', hostel: '' }); setShowManual(false) }) }
  const updateManual = (event) => setManual((current) => ({ ...current, [event.target.name]: event.target.value }))

  return <><header className="page-header"><div><p className="eyebrow">Administration</p><h1>Import students</h1><p>Upload a spreadsheet or add one student manually.</p></div><button className="secondary-button manual-add-button" onClick={() => setShowManual((current) => !current)}><UserPlus size={17} />{showManual ? 'Close manual entry' : 'Add student manually'}</button></header>{showManual && <section className="panel manual-student-form"><div className="section-intro"><UserPlus className="import-icon" size={28} /><div><h2>Add one student</h2><p>Registration numbers already in the database are updated instead of duplicated.</p></div></div><form className="user-form" onSubmit={submitManual}><label className="field">Student name<input name="name" value={manual.name} onChange={updateManual} placeholder="Student full name" required /></label><label className="field">Registration number<input name="registrationId" value={manual.registrationId} onChange={updateManual} placeholder="2025…" required /></label><label className="field">Mobile number<input name="mobile" value={manual.mobile} onChange={updateManual} placeholder="10-digit mobile number" required /></label><label className="field">Hostel<select name="hostel" value={manual.hostel} onChange={updateManual} required><option value="" disabled>Select hostel</option><option value="NBH (North Block)">NBH (North Block)</option><option value="SBH (South Block)">SBH (South Block)</option><option value="SQ (Staff Quarters)">SQ (Staff Quarters)</option><option value="VS (Vinay Sadan)">VS (Vinay Sadan)</option></select></label><button className="primary-button" disabled={importing}>{importing ? 'Saving…' : 'Save student'}</button></form></section>}<section className="panel import-box"><FileUp className="import-icon" size={34} /><h2>Upload student spreadsheet</h2><p>Use an Excel or CSV file with these required columns: <strong>Name, Registration Number, Mobile No., Hostel</strong>.</p><input ref={fileInput} className="file-input" id="student-file" type="file" accept=".xlsx,.xls,.csv" onChange={selectFile} /><label className="file-picker" htmlFor="student-file"><Upload size={18} />Choose Excel or CSV file</label>{fileName && <p className="selected-file"><FileSpreadsheet size={17} />{fileName}</p>}<p className="import-help">The first worksheet is imported. Existing registration numbers are updated; new ones are added.</p>{errors.length > 0 && <div className="import-errors"><strong>Fix these issues before importing:</strong><ul>{errors.slice(0, 8).map((error) => <li key={error}>{error}</li>)}</ul>{errors.length > 8 && <p>…and {errors.length - 8} more.</p>}</div>}{students.length > 0 && !errors.length && <div className="import-preview"><strong>{students.length} student{students.length === 1 ? '' : 's'} ready to import</strong><span>Preview: {students.slice(0, 3).map((student) => student.name).join(', ')}{students.length > 3 ? '…' : ''}</span><button className="primary-button" type="button" onClick={upload} disabled={importing}>{importing ? 'Importing…' : `Import ${students.length} students`}</button></div>}{status && <p className={status.type === 'error' ? 'form-error' : 'form-success'}>{status.message}</p>}</section></>
}
