import { useState } from "react";
import { generateAcademicStructure } from "../../services/academicGeneratorService";

export default function AcademicSetup() {

    const [form, setForm] = useState({
        departmentName: "",
        startYear: 2022,
        endYear: 2024,
        totalSemesters: 8
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleGenerate = async () => {
        setLoading(true);

        const res = await generateAcademicStructure({
            departmentName: form.departmentName,
            startYear: Number(form.startYear),
            endYear: Number(form.endYear),
            totalSemesters: Number(form.totalSemesters)
        });

        setLoading(false);

        if (res.success) {
            alert("Academic Structure Generated Successfully!");
        } else {
            alert("Error generating structure");
        }
    };

    return (
        <div className="p-6 text-white">

            <h1 className="text-2xl font-bold mb-6">
                Academic Structure Generator
            </h1>

            <div className="bg-[#111827] p-6 rounded-xl space-y-4">

                <input
                    name="departmentName"
                    placeholder="Department Name"
                    className="w-full p-2 bg-[#0f172a] rounded"
                    onChange={handleChange}
                />

                <input
                    name="startYear"
                    type="number"
                    placeholder="Start Year"
                    className="w-full p-2 bg-[#0f172a] rounded"
                    onChange={handleChange}
                />

                <input
                    name="endYear"
                    type="number"
                    placeholder="End Year"
                    className="w-full p-2 bg-[#0f172a] rounded"
                    onChange={handleChange}
                />

                <input
                    name="totalSemesters"
                    type="number"
                    placeholder="Total Semesters (e.g. 8)"
                    className="w-full p-2 bg-[#0f172a] rounded"
                    onChange={handleChange}
                />

                <button
                    onClick={handleGenerate}
                    disabled={loading}
                    className="bg-indigo-600 px-4 py-2 rounded w-full"
                >
                    {loading ? "Generating..." : "Generate Structure"}
                </button>

            </div>
        </div>
    );
}