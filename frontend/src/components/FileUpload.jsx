export default function FileUpload({ onUpload, loading }) {
  return (
    <input
      type="file"
      accept=".csv,.xlsx,.xls"
      disabled={loading}
      onChange={(e) => e.target.files[0] && onUpload(e.target.files[0])}
    />
  );
}