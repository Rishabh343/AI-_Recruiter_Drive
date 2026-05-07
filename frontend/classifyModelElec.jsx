//   const [pendingFile, setPendingFile] = useState(null);
//  const [selectedCategoryId, setSelectedCategoryId] = useState("");
//   const [categories, setCategories] = useState([]);



// const modalContent = isElectron && pendingFile && (
//     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//       <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
//         <h3 className="text-lg font-bold mb-2">📄 New Resume Detected!</h3>
//         <p className="mb-1">
//           <strong>File:</strong> {pendingFile.name}
//         </p>
//         <p className="mb-4">
//           <strong>Size:</strong> {(pendingFile.size / 1024).toFixed(2)} KB
//         </p>

//         <select
//           className="w-full p-2 border border-gray-300 rounded mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
//           value={selectedCategoryId}
//           onChange={(e) => setSelectedCategoryId(e.target.value)}
//         >
//           <option value="">Select Category</option>
//           {categories.length > 0 ? (
//             categories.map((cat) => (
//               <option key={cat.id} value={cat.id}>
//                 {cat.name}
//               </option>
//             ))
//           ) : (
//             <>
//               <option value="1">Software Engineer</option>
//               <option value="2">Data Scientist</option>
//               <option value="3">Project Manager</option>
//               <option value="4">DevOps Engineer</option>
//               <option value="5">UI/UX Designer</option>
//             </>
//           )}
//         </select>

//         <div className="flex gap-3">
//           <button
//             className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition-colors"
//             onClick={handleClassify}
//           >
//             Classify & Move
//           </button>
//           <button
//             className="flex-1 bg-gray-300 text-gray-800 py-2 rounded hover:bg-gray-400 transition-colors"
//             onClick={() => setPendingFile(null)}
//           >
//             Ignore
//           </button>
//         </div>
//       </div>
//     </div>
//   );