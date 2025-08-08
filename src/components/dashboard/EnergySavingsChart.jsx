// BarChartComponent.jsx
import React from "react";
import ReactEcharts from "echarts-for-react";
import "./chart.css";


//   const pieChartOption = {
//     backgroundColor: "#0F172B",
//     title: {
//       text: "Energy Savings",
//       left: "2%",
//       textStyle: {
//         color: "#fff",
//         fontSize: 20,
//       },
//     },
//     tooltip: {
//       trigger: "item",
//       backgroundColor: "#333",
//       borderColor: "#777",
//       textStyle: {
//         color: "#fff",
//       },
//     },
//     series: [
//       {
//         name: "Devices 1",
//         type: "pie",
//         radius: ["30%", "50%"],
//         center: ["25%", "50%"], // Positioning the first pie chart
//         data: [
//           { value: 1048, name: "Usage" },
//           { value: 735, name: "Savings" },
//         ],
//         emphasis: {
//           itemStyle: {
//             shadowBlur: 10,
//             shadowOffsetX: 0,
//             shadowColor: "rgba(0, 0, 0, 0.5)",
//           },
//         },
//         itemStyle: {
//           color: function (params) {
//             const colors = ["#6a5acd", "#ff6347"];
//             return colors[params.dataIndex];
//           },
//         },
//         label: {
//           show: false,
//         },
//       },
//       {
//         name: "Devices 2",
//         type: "pie",
//         radius: ["30%", "50%"],
//         center: ["70%", "50%"], // Positioning the second pie chart
//         data: [
//           { value: 2048, name: "Usage" },
//           { value: 835, name: "Savings" },
//         ],
//         emphasis: {
//           itemStyle: {
//             shadowBlur: 10,
//             shadowOffsetX: 0,
//             shadowColor: "rgba(0, 0, 0, 0.5)",
//           },
//         },
//         itemStyle: {
//           color: function (params) {
//             const colors = ["#6a5acd", "#ff6347"];
//             return colors[params.dataIndex];
//           },
//         },
//         label: {
//           show: false,
//         },
//       },
//     ],
//     legend: {
//       bottom: "5%",
//       left: "center",
//       textStyle: {
//         color: "#fff",
//       },
//     },
//   };

//   return (
//     <div className="w-full bg-[#0F172B] rounded-xl">
//       <ReactEcharts option={pieChartOption} className="p-2.5" />
//     </div>
//   );
// };
const pieChartOption = {
  backgroundColor: "#0F172B",
  title: {
    text: "Energy Savings",
    left: "2%",
    textStyle: {
      color: "#fff",
      fontSize: 20,
    },
  },
  tooltip: {
    trigger: "item",
    backgroundColor: "#333",
    borderColor: "#777",
    textStyle: {
      color: "#fff",
    },
    formatter: function (params) {
      // Add unit based on series name
      let unit = params.seriesName === "Energy (kWh)" ? " kWh" : " INR";
      return `${params.name}: ${params.value}${unit} (${params.percent}%)`;
    }
  },
  series: [
    {
      name: "Energy (kWh)",
      type: "pie",
      radius: ["30%", "50%"],
      center: ["25%", "50%"], // First pie chart position
      data: [
        { value: 1200, name: "Usage" },
        { value: 450, name: "Savings" },
      ],
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: "rgba(0, 0, 0, 0.5)",
        },
      },
      itemStyle: {
        color: function (params) {
          const colors = ["#6a5acd", "#ff6347"];
          return colors[params.dataIndex];
        },
      },
      label: { show: false },
    },
    {
      name: "Cost (INR)",
      type: "pie",
      radius: ["30%", "50%"],
      center: ["70%", "50%"], // Second pie chart position
      data: [
        { value: 5000, name: "Usage" },
        { value: 1800, name: "Savings" },
      ],
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: "rgba(0, 0, 0, 0.5)",
        },
      },
      itemStyle: {
        color: function (params) {
          const colors = ["#6a5acd", "#ff6347"];
          return colors[params.dataIndex];
        },
      },
      label: { show: false },
    },
  ],
  legend: {
    bottom: "5%",
    left: "center",
    textStyle: { color: "#fff" },
  },
};


export default EnergySavingsChart;
