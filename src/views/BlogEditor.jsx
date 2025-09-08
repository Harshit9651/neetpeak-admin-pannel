import React, { useState, useMemo, useEffect } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { PenTool, Eye, FileText, Save } from "lucide-react";
import { BlogApi } from "../services/api/blog.api";
import { useParams } from "react-router-dom";
import LoaderOverlay from "../components/LoaderOverlay";
import { set } from "react-hook-form";
import Swal from "sweetalert2";

const BlogEditor = () => {
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [isDraft, setIsDraft] = useState(false);
  const [category, setCategory] = useState("");
const categoryOptions = [
  "BTP",
  "FIORI",
  "UI5",
  "ABAP",
  "Build apps",
  "Build process automation",
  "Build workzone",
  "AI",
  "CAPM",
  "RAP",
];


  const { id } = useParams();
  const [loading, setLoading] = useState(false);

  const modules = useMemo(
    () => ({
      toolbar: [
        [{ header: [1, 2, 3, 4, 5, 6, false] }],
        ["bold", "italic", "underline", "strike"],
        [{ script: "sub" }, { script: "super" }],
        [{ color: [] }, { background: [] }],
        [{ list: "ordered" }, { list: "bullet" }],
        [{ indent: "-1" }, { indent: "+1" }],
        [{ align: [] }],
        ["link", "image", "video"],
        ["blockquote", "code-block"],
        ["clean"],
      ],
      clipboard: { matchVisual: false },
    }),
    []
  );

  const formats = [
    "header",
    "bold",
    "italic",
    "underline",
    "strike",
    "script",
    "color",
    "background",
    "list",
    "bullet",
    "indent",
    "align",
    "link",
    "image",
    "video",
    "blockquote",
    "code-block",
  ];

  const handleContentChange = (value) => {
    setContent(value);
  };

  const wordCount = content
    .replace(/<[^>]*>/g, "")
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0).length;
  const charCount = content.replace(/<[^>]*>/g, "").length;

  const extractImages = (html) => {
    const div = document.createElement("div");
    div.innerHTML = html;
    const base64Images = [];

    let index = 0;
    div.querySelectorAll("img").forEach((img) => {
      const src = img.getAttribute("src");
      if (src && src.startsWith("data:image")) {
        base64Images.push(src);
        img.setAttribute("data-placeholder", `image_${index}`);
        img.removeAttribute("src");
        index++;
      }
    });

    return {
      cleanHTML: div.innerHTML,
      imageQueue: base64Images,
    };
  };

 useEffect(() => {
    if (id) {
      setLoading(true);
      BlogApi.getBlogById(id).then((res) => {
       
        if (res.success) {
          setLoading(false);
          setTitle(res.data.title);
          setContent(res.data.content);
          setThumbnailPreview(res.data.thumbnail); 
          setCategory(res.data.category || "");
        } else {
          setLoading(false);
          alert("Failed to fetch blog data");
        }
      });
    }
  }, [id]);

const handleSubmit = async () => {
  if (!title || !content) {
    Swal.fire({
      icon: "warning",
      title: "Required Fields",
      text: "Please provide both title and content.",
    });
    return;
  }
if (!category) {
  Swal.fire({
    icon: "warning",
    title: "Category Missing",
    text: "Please select a blog category.",
  });
  return;
}
if (!thumbnail) {
  Swal.fire({
    icon: "warning",
    title: "Thumbnail Missing",
    text: "Please select a blog Thumbnail.",
  });
  return;
}


  const { cleanHTML, imageQueue } = extractImages(content);
  const formData = new FormData();

  formData.append("title", title);
  formData.append("content", cleanHTML);
  formData.append("wordCount", wordCount.toString());
  formData.append("charCount", charCount.toString());
  formData.append("draft", isDraft);
  formData.append("category", category);


  if (thumbnail) {
    formData.append("thumbnail", thumbnail);
  }

  imageQueue.forEach((base64, index) => {
    const blob = dataURLtoBlob(base64);
    formData.append("images", blob, `image${index}.png`);
  });

  try {
    setLoading(true);
    let res;
    if (id) {
      res = await BlogApi.updateBlog(id, formData);
    } else {
      res = await BlogApi.addNewBlog(formData);
    }

    setLoading(false);

    if (res.success) {
      await Swal.fire({
        icon: "success",
        title: `Blog ${id ? "Updated" : "Created"}!`,
        text: "Your blog was successfully saved.",
        timer: 2000,
        showConfirmButton: false,
      });
      setContent("");
      setTitle("");
      setThumbnail(null);
      setThumbnailPreview(null);
    } else {
      Swal.fire({
        icon: "error",
        title: "Operation Failed",
        text: "Something went wrong while saving the blog.",
      });
    }
  } catch (error) {
    setLoading(false);
    console.error(error);
    Swal.fire({
      icon: "error",
      title: "Server Error",
      text: "Failed to process your request. Try again later.",
    });
  }
};


  const dataURLtoBlob = (dataURL) => {
    const byteString = atob(dataURL.split(",")[1]);
    const mimeString = dataURL.split(",")[0].split(":")[1].split(";")[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ia], { type: mimeString });
  };

  return (
    <>
    <LoaderOverlay loading={loading} />
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="bg-white shadow-lg border-b border-gray-200">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
  <div className="flex flex-col md:flex-row justify-between items-center gap-4">
    
    {/* Left Side: Word & Char Count */}
    <div className="flex items-center gap-3 text-sm text-gray-700">
      <div className="flex items-center gap-2 bg-gray-100 px-4 py-1.5 rounded-full shadow-sm">
        <FileText className="w-4 h-4 text-gray-500" />
        <span>{wordCount} words</span>
      </div>
      <div className="flex items-center gap-2 bg-gray-100 px-4 py-1.5 rounded-full shadow-sm">
        <span>{charCount} chars</span>
      </div>
    </div>

    {/* Right Side: Draft Toggle + Submit */}
    <div className="flex items-center gap-4">
      {/* Draft Toggle */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-700">Draft</span>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={isDraft}
            onChange={(e) => setIsDraft(e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-blue-600 transition duration-300"></div>
          <div className="absolute left-0.5 top-0.5 bg-white w-5 h-5 rounded-full shadow-md transition-transform duration-300 transform peer-checked:translate-x-full"></div>
        </label>
      </div>

      {/* Submit Button */}
     <button
  onClick={handleSubmit}
  className="flex items-center gap-2 bg-gradient-to-tr from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white px-6 py-2.5 rounded-2xl font-semibold shadow-md hover:shadow-xl transition-all duration-300 border border-white/20 backdrop-blur-sm"
>
  <Save className="w-5 h-5" />
  <span>Submit</span>
</button>

    </div>
  </div>
</div>

      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <PenTool className="w-5 h-5 text-blue-600" />
                    <h2 className="text-lg font-semibold text-gray-900">
                      Write Your Blog
                    </h2>
                  </div>
                  <div className="text-xs text-gray-500 bg-white px-2 py-1 rounded-full">
               Draf
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className="mb-6">
                  <label
                    htmlFor="title"
                    className="block text-sm font-medium text-gray-700 mb-3"
                  >
                    Post Title
                  </label>
                  <input
                    type="text"
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter a blog title"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-lg font-semibold placeholder-gray-400 bg-gray-50 focus:bg-white"
                  />
                </div>

                <label className="block text-sm font-medium text-gray-700 mb-2">
           
                </label>
                <div className="mb-6">
  <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
    Blog Category
  </label>
  <select
    id="category"
    value={category}
    onChange={(e) => setCategory(e.target.value)}
    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-base bg-gray-50 focus:bg-white"
  >
    <option value="" disabled>
      Select category
    </option>
    {categoryOptions.map((cat) => (
      <option key={cat} value={cat}>
        {cat}
      </option>
    ))}
  </select>
</div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Thumbnail Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setThumbnail(file);
                        setThumbnailPreview(URL.createObjectURL(file));
                      }
                    }}
                    className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:border file:border-gray-200 file:rounded-md file:text-sm file:font-semibold file:bg-gray-50 file:text-gray-700 hover:file:bg-gray-100"
                  />

                  {thumbnailPreview && (
                    <img
                      src={thumbnailPreview}
                      alt="Thumbnail Preview"
                      className="w-full h-auto mt-4 rounded-xl border border-gray-200 shadow-sm"
                    />
                  )}
                </div>

                <ReactQuill
                  theme="snow"
                  value={content}
                  onChange={handleContentChange}
                  modules={modules}
                  formats={formats}
                  placeholder="Start writing your blog post..."
                  className="min-h-[500px]"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 px-6 py-4 border-b border-gray-100">
              <div className="flex items-center space-x-2">
                <Eye className="w-5 h-5 text-green-600" />
                <h2 className="text-lg font-semibold text-gray-900">
                  Live Preview
                </h2>
              </div>
            </div>
            <div className="p-6 max-h-[600px] overflow-y-auto">
              <article className="prose prose-lg max-w-none">
                {title && <h1 className="text-4xl font-bold mb-4">{title}</h1>}
                <div dangerouslySetInnerHTML={{ __html: content }} />
              </article>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default BlogEditor;
