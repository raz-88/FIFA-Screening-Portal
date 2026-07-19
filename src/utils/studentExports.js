import * as XLSX from 'xlsx'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { studentStatusLabel } from './studentStatus'

const formatTime = (record) => record?.timestamp?.toDate ? record.timestamp.toDate().toLocaleString() : record?.timestamp ? new Date(record.timestamp).toLocaleString() : '—'
const checkpointValue = (student, key) => {
  const item = student.checkpoints?.[key]
  return item?.timestamp ? `${formatTime(item)}${item.userName ? ` (${item.userName})` : ''}` : '—'
}
const reportRows = (students) => students.map((student, index) => ({
  'S.N.': index + 1,
  'Registration Number': student.registrationId || '',
  Name: student.name || '',
  Mobile: student.mobile || '',
  Hostel: student.hostel || '',
  Status: studentStatusLabel(student),
  'Hostel Departure': checkpointValue(student, 'hostelDeparture'),
  'Security Check In': checkpointValue(student, 'securityCheckIn'),
  'Security Check Out': checkpointValue(student, 'securityCheckOut'),
  'SB Entrance Check In': checkpointValue(student, 'sbEntranceCheckIn'),
  'SB Entrance Check Out': checkpointValue(student, 'sbEntranceCheckOut'),
  'Venue Check In': checkpointValue(student, 'venueCheckIn'),
  'Venue Check Out': checkpointValue(student, 'venueCheckOut'),
  'Hostel Return': checkpointValue(student, 'hostelReturn'),
}))

export function exportStudentsExcel(students, fileName) {
  const sheet = XLSX.utils.json_to_sheet(reportRows(students))
  sheet['!cols'] = [{ wch: 7 }, { wch: 20 }, { wch: 28 }, { wch: 16 }, { wch: 25 }, { wch: 24 }, ...Array(8).fill({ wch: 31 })]
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, sheet, 'Student attendance')
  XLSX.writeFile(workbook, `${fileName}.xlsx`)
}

export function exportStudentsPdf(students, title, fileName) {
  const document = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  document.setFontSize(15)
  document.text(title, 14, 14)
  document.setFontSize(8)
  document.text(`Generated: ${new Date().toLocaleString()}  •  ${students.length} students`, 14, 20)
  autoTable(document, {
    startY: 24,
    head: [['S.N.', 'Registration', 'Name', 'Hostel', 'Status', 'Hostel departure', 'Security in', 'Security out', 'SB in', 'SB out', 'Venue in', 'Venue out', 'Hostel return']],
    body: students.map((student, index) => [index + 1, student.registrationId || '', student.name || '', student.hostel || '', studentStatusLabel(student), checkpointValue(student, 'hostelDeparture'), checkpointValue(student, 'securityCheckIn'), checkpointValue(student, 'securityCheckOut'), checkpointValue(student, 'sbEntranceCheckIn'), checkpointValue(student, 'sbEntranceCheckOut'), checkpointValue(student, 'venueCheckIn'), checkpointValue(student, 'venueCheckOut'), checkpointValue(student, 'hostelReturn')]),
    styles: { fontSize: 4.8, cellPadding: 1 },
    headStyles: { fillColor: [0, 155, 125] },
  })
  document.save(`${fileName}.pdf`)
}
