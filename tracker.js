import fs from "fs/promises";
import { exit } from "process";

let pathFile = "./tasks.json";

// read all data
async function readFileData() {
  try {
    let data = await fs.readFile(pathFile, "utf-8");
    return data ? JSON.parse(data) : [];
  } catch (error) {
    if (error.code === "ENOENT") {
      console.log("File not found, return array");
      return [];
    }
    console.log("Error while read data: ", error);
    return [];
  }
}

// add task
async function addTask(description, status = "todo") {
  const newData = {
    id: Date.now(),
    description: description,
    status: status,
    createdAt: new Date().toISOString(),
  };

  try {
    // read file data
    const readFile = await fs.readFile(pathFile, "utf-8");
    let database;

    if (readFile) {
      database = JSON.parse(readFile);
    } else {
      database = [];
    }

    // push file new data
    database.push(newData);

    // append or write to file
    await fs.writeFile(pathFile, JSON.stringify(database, null, 2));

    console.log(`Added data completed! task: ${newData.description}`);
  } catch (error) {
    console.error("Error while adding data!", error);
  }
}

// update data description
async function updateData(target, idTask, desc) {
  try {
    // find data
    const findData = await readFileData();

    // get data by id
    const task = findData.findIndex((item) => item.id === Number(idTask));

    // update data
    if (task !== -1) {
      if (target == "update") {
        findData[task].description = desc;
        findData[task].updatedAt = new Date().toISOString();

        await fs.writeFile(pathFile, JSON.stringify(findData, null, 2));
      } else if (target == "mark-in-progress" || target == "mark-done") {
        // split target status
        let newStatus = target.split("-");
        newStatus.splice(0, 1);

        // add to array
        findData[task].status = newStatus.toString().replace(",", "-");
        findData[task].updatedAt = new Date().toISOString();

        await fs.writeFile(pathFile, JSON.stringify(findData, null, 2));
      }
    } else {
      throw new Error("Task not found");
    }

    console.log("Updated data successfully.");
  } catch (error) {
    console.error("Error while updated data: ", error);
  }
}

// deleted data
async function deleteData(idTask) {
  try {
    // find data
    const dataTask = await readFileData();

    // get index data
    const getIndex = dataTask.findIndex((item) => item.id === Number(idTask));

    // validation
    if (getIndex !== -1) {
      // splice data from index
      dataTask.splice(getIndex, 1);

      // save data
      await fs.writeFile(pathFile, JSON.stringify(dataTask, null, 2));
      console.log(`Deleted data id: ${idTask} successfully!`);
    } else {
      console.log("Data not found, previously deleted");
    }
  } catch (error) {
    console.error("Error while deleted data: ", error);
  }
}

// show task list
async function showTask(status) {
  try {
    if (status) {
      // get data
      const data = await readFileData();
      data.forEach((element) => {
        if (element.status == status) {
          console.log(element);
        }
      });
    } else {
      console.log(await readFileData());
    }
  } catch (error) {
    console.error("Error while showing data: ", error);
  }
}

// condition command line
if (process.argv[2] == "add") {
  addTask(process.argv[3]);
} else if (process.argv[2] == "update" || process.argv[2] == "mark-in-progress" || process.argv[2] == "mark-done") {
  updateData(process.argv[2], process.argv[3], process.argv[4]);
} else if (process.argv[2] == "del") {
  deleteData(process.argv[3]);
} else if (process.argv[2] == "list") {
  showTask(process.argv[3]);
} else {
  console.log("Nothing command, make sure create command and action 'add', 'update' or 'del'");
  process.exit(0);
}
