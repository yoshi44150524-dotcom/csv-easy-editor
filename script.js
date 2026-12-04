const uploadButton = document.getElementById("uploadButton");
const csvFile = document.getElementById("csvFile");
const previewArea = document.getElementById("previewArea");

const removeBlankRowsButton = document.getElementById("removeBlankRowsButton");
const undoButton = document.getElementById("undoButton");
const removeDuplicateRowsButton = document.getElementById(
  "removeDuplicateRowsButton",
);

const columnCheckboxes = document.getElementById("columnCheckboxes");

// 列の一括選択・解除ボタン
const selectAllColumnsButton = document.getElementById(
  "selectAllColumnsButton",
);

const deselectAllColumnsButton = document.getElementById(
  "deselectAllColumnsButton",
);

// 選択中の列数表示
const columnSelectionCount = document.getElementById("columnSelectionCount");
const removeSelectedColumnsButton = document.getElementById(
  "removeSelectedColumnsButton",
);
const keepSelectedColumnsButton = document.getElementById(
  "keepSelectedColumnsButton",
);

const showColumnControlsButton = document.getElementById(
  "showColumnControlsButton",
);
// 列の抽出ボタン
const showKeepColumnsControlsButton = document.getElementById(
  "showKeepColumnsControlsButton",
);

// 各操作エリア
const blankRowsControls = document.getElementById("blankRowsControls");
const duplicateRowsControls = document.getElementById("duplicateRowsControls");

// 各操作の実行ボタン
const executeRemoveBlankRowsButton = document.getElementById(
  "executeRemoveBlankRowsButton",
);
const executeRemoveDuplicateRowsButton = document.getElementById(
  "executeRemoveDuplicateRowsButton",
);

// 加工結果の表示エリア
const blankRowsResult = document.getElementById("blankRowsResult");
const duplicateRowsResult = document.getElementById("duplicateRowsResult");
const columnResult = document.getElementById("columnResult");

// 列操作エリアのタイトルと説明
const columnControlsTitle = document.getElementById("columnControlsTitle");
const columnControlsDescription = document.getElementById(
  "columnControlsDescription",
);
const columnControls = document.getElementById("columnControls");

const downloadButton = document.getElementById("downloadButton");

const downloadExcelButton = document.getElementById("downloadExcelButton");

// すべての操作エリアを閉じる
function hideAllControls() {
  blankRowsControls.hidden = true;
  duplicateRowsControls.hidden = true;
  columnControls.hidden = true;
}

// 加工結果メッセージをリセット
function clearOperationResults() {
  blankRowsResult.hidden = true;
  duplicateRowsResult.hidden = true;
  columnResult.hidden = true;

  blankRowsResult.textContent = "";
  duplicateRowsResult.textContent = "";
  columnResult.textContent = "";
}

// 空白行削除ボタンをクリックしたとき
removeBlankRowsButton.addEventListener("click", function () {
  hideAllControls();
  clearOperationResults();
  blankRowsControls.hidden = false;

  blankRowsControls.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
});

// 空白行削除を実行
executeRemoveBlankRowsButton.addEventListener("click", function () {
  if (csvData.length <= 1) return;

  savePreviousState();

  const header = csvData[0];
  const dataRows = csvData.slice(1);

  // 加工前の行数
  const beforeCount = dataRows.length;

  const filteredRows = dataRows.filter((row) =>
    row.some((cell) => cell.trim() !== ""),
  );

  // 削除した行数と加工後の行数
  const deletedCount = beforeCount - filteredRows.length;
  const afterCount = filteredRows.length;

  csvData = [header, ...filteredRows];

  displayCSV(csvData);

  blankRowsResult.textContent = `${deletedCount}件の空白行を削除しました。（加工前：${beforeCount}行 → 加工後：${afterCount}行）`;

  blankRowsResult.hidden = false;
});

// 重複行削除ボタンをクリックしたとき
removeDuplicateRowsButton.addEventListener("click", function () {
  hideAllControls();
  clearOperationResults();
  duplicateRowsControls.hidden = false;

  duplicateRowsControls.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
});

// 重複行削除を実行
executeRemoveDuplicateRowsButton.addEventListener("click", function () {
  if (csvData.length <= 1) return;

  savePreviousState();

  const header = csvData[0];
  const dataRows = csvData.slice(1);

  // 加工前の行数
  const beforeCount = dataRows.length;

  const uniqueRows = [];
  const seenRows = new Set();

  dataRows.forEach((row) => {
    const key = JSON.stringify(row);

    if (!seenRows.has(key)) {
      seenRows.add(key);
      uniqueRows.push(row);
    }
  });

  // 削除した行数と加工後の行数
  const deletedCount = beforeCount - uniqueRows.length;
  const afterCount = uniqueRows.length;

  csvData = [header, ...uniqueRows];

  displayCSV(csvData);

  // 結果を表示
  duplicateRowsResult.textContent = `${deletedCount}件の重複行を削除しました。（加工前：${beforeCount}行 → 加工後：${afterCount}行）`;

  duplicateRowsResult.hidden = false;
});

// 不要列削除ボタンをクリックしたとき
showColumnControlsButton.addEventListener("click", function () {
  hideAllControls();
  clearOperationResults();

  columnMode = "delete";

  columnControlsTitle.textContent = "不要列の削除";
  columnControlsDescription.textContent = "削除したい列を選択してください。";

  removeSelectedColumnsButton.hidden = false;
  keepSelectedColumnsButton.hidden = true;

  columnControls.hidden = false;
  displayColumnCheckboxes();

  columnControls.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
});

// 列の抽出ボタンをクリックしたとき
showKeepColumnsControlsButton.addEventListener("click", function () {
  hideAllControls();
  clearOperationResults();

  columnMode = "keep";

  columnControlsTitle.textContent = "列の抽出";
  columnControlsDescription.textContent = "残したい列を選択してください。";

  removeSelectedColumnsButton.hidden = true;
  keepSelectedColumnsButton.hidden = false;

  columnControls.hidden = false;
  displayColumnCheckboxes();

  columnControls.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
});

let csvData = [];

// 列操作のモード
let columnMode = "keep";

// 元に戻すためのデータ保存
let previousCsvData = null;

// 加工前のCSVデータを保存
function savePreviousState() {
  previousCsvData = csvData.map((row) => [...row]);
  undoButton.disabled = false;
}

// ファイル選択ボタン
uploadButton.addEventListener("click", function () {
  csvFile.click();
});

// CSVファイル読み込み
csvFile.addEventListener("change", function () {
  const file = csvFile.files[0];

  if (!file) {
    return;
  }

  const reader = new FileReader();

  reader.onload = function (event) {
    csvData = parseCSV(event.target.result);

    // 元に戻すデータをリセット
    previousCsvData = null;
    undoButton.disabled = true;

    // 操作エリアを閉じる
    hideAllControls();

    // 列操作ボタンの表示を初期化
    removeSelectedColumnsButton.hidden = true;
    keepSelectedColumnsButton.hidden = true;

    // 加工結果メッセージをリセット
    blankRowsResult.hidden = true;
    duplicateRowsResult.hidden = true;
    columnResult.hidden = true;

    // 加工結果のテキストもクリア
    blankRowsResult.textContent = "";
    duplicateRowsResult.textContent = "";
    columnResult.textContent = "";

    displayCSV(csvData);
    displayColumnCheckboxes();

    removeBlankRowsButton.disabled = false;
    removeDuplicateRowsButton.disabled = false;
    removeSelectedColumnsButton.disabled = false;
    keepSelectedColumnsButton.disabled = false;
    showColumnControlsButton.disabled = false;
    showKeepColumnsControlsButton.disabled = false;
    downloadButton.disabled = false;
    downloadExcelButton.disabled = false;
  };

  reader.onerror = function () {
    previewArea.textContent = "ファイルの読み込みに失敗しました。";
  };

  reader.readAsText(file, "UTF-8");
});

// CSV解析
function parseCSV(text) {
  text = text.replace(/^\uFEFF/, "");

  const rows = [];
  let row = [];
  let value = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        value += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === "," && !insideQuotes) {
      row.push(value);
      value = "";
    } else if ((char === "\n" || char === "\r") && !insideQuotes) {
      if (char === "\r" && nextChar === "\n") {
        i++;
      }

      row.push(value);
      rows.push(row);

      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  if (row.length > 0 || value !== "") {
    row.push(value);
    rows.push(row);
  }

  return rows;
}

// CSVを表形式で表示
function displayCSV(data) {
  if (data.length === 0) {
    previewArea.textContent = "CSVにデータがありません。";
    return;
  }

  const table = document.createElement("table");
  table.className = "preview-table";

  data.forEach((row, rowIndex) => {
    const tr = document.createElement("tr");

    row.forEach((cell) => {
      const td = document.createElement(rowIndex === 0 ? "th" : "td");
      td.textContent = cell;
      tr.appendChild(td);
    });

    table.appendChild(tr);
  });

  previewArea.innerHTML = "";
  previewArea.appendChild(table);
}

// 列選択チェックボックスを表示
function displayColumnCheckboxes() {
  columnCheckboxes.innerHTML = "";

  if (csvData.length === 0) {
    updateColumnSelectionCount();
    return;
  }

  const headers = csvData[0];

  headers.forEach((header, index) => {
    const label = document.createElement("label");
    label.className = "column-checkbox";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = index;
    checkbox.checked = columnMode === "keep";

    const text = document.createElement("span");
    text.textContent = header || `列${index + 1}`;

    label.appendChild(checkbox);
    label.appendChild(text);

    columnCheckboxes.appendChild(label);
  });

  // 選択中の列数を更新
  updateColumnSelectionCount();
}

// 選択されている列番号を取得
function getSelectedColumns() {
  const checkboxes = columnCheckboxes.querySelectorAll(
    'input[type="checkbox"]',
  );

  return Array.from(checkboxes)
    .filter((checkbox) => checkbox.checked)
    .map((checkbox) => Number(checkbox.value));
}

// 選択中の列数を更新
function updateColumnSelectionCount() {
  const checkboxes = columnCheckboxes.querySelectorAll(
    'input[type="checkbox"]',
  );

  const totalCount = checkboxes.length;
  const selectedCount = getSelectedColumns().length;

  columnSelectionCount.textContent = `${selectedCount} / ${totalCount} 列選択中`;
}

// すべての列を選択
selectAllColumnsButton.addEventListener("click", function () {
  const checkboxes = columnCheckboxes.querySelectorAll(
    'input[type="checkbox"]',
  );

  checkboxes.forEach((checkbox) => {
    checkbox.checked = true;
  });

  updateColumnSelectionCount();
});

// すべての列の選択を解除
deselectAllColumnsButton.addEventListener("click", function () {
  const checkboxes = columnCheckboxes.querySelectorAll(
    'input[type="checkbox"]',
  );

  checkboxes.forEach((checkbox) => {
    checkbox.checked = false;
  });

  updateColumnSelectionCount();
});

// チェックボックスを個別に変更したとき
columnCheckboxes.addEventListener("change", function () {
  updateColumnSelectionCount();
});

// 選択した列を削除
removeSelectedColumnsButton.addEventListener("click", function () {
  const selectedColumns = getSelectedColumns();

  if (selectedColumns.length === 0) {
    alert("削除する列を選択してください。");
    return;
  }

  if (selectedColumns.length === csvData[0].length) {
    alert("すべての列を削除することはできません。");
    return;
  }

  savePreviousState();

  // 加工前の列数
  const beforeCount = csvData[0].length;

  // 削除する列数
  const deletedCount = selectedColumns.length;

  csvData = csvData.map((row) =>
    row.filter((cell, index) => !selectedColumns.includes(index)),
  );

  // 加工後の列数
  const afterCount = csvData[0].length;

  displayCSV(csvData);
  displayColumnCheckboxes();

  // 結果を表示
  columnResult.textContent = `${deletedCount}列を削除しました。（加工前：${beforeCount}列 → 加工後：${afterCount}列）`;

  columnResult.hidden = false;
});

// 選択した列だけを残す
keepSelectedColumnsButton.addEventListener("click", function () {
  const selectedColumns = getSelectedColumns();

  if (selectedColumns.length === 0) {
    alert("少なくとも1列は選択してください。");
    return;
  }

  savePreviousState();

  // 加工前の列数
  const beforeCount = csvData[0].length;

  // 残す列数
  const keptCount = selectedColumns.length;

  csvData = csvData.map((row) =>
    row.filter((cell, index) => selectedColumns.includes(index)),
  );

  // 加工後の列数
  const afterCount = csvData[0].length;

  displayCSV(csvData);
  displayColumnCheckboxes();

  // 結果を表示
  columnResult.textContent = `${keptCount}列を残しました。（加工前：${beforeCount}列 → 加工後：${afterCount}列）`;

  columnResult.hidden = false;
});

// CSVダウンロード
downloadButton.addEventListener("click", function () {
  if (csvData.length === 0) {
    alert("ダウンロードするデータがありません。");
    return;
  }

  // CSV形式に変換
  const csvText = csvData
    .map((row) => {
      return row
        .map((cell) => {
          const value = String(cell);

          // カンマ・ダブルクォーテーション・改行などを含む場合は引用符で囲む
          if (/[",\r\n]/.test(value) || /^\s|\s$/.test(value)) {
            return '"' + value.replace(/"/g, '""') + '"';
          }

          return value;
        })
        .join(",");
    })
    .join("\r\n");

  // UTF-8 BOMを付ける
  const bom = "\uFEFF";
  const blob = new Blob([bom + csvText], {
    type: "text/csv;charset=utf-8;",
  });

  // ダウンロード用リンクを作成
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "processed.csv";

  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  URL.revokeObjectURL(url);
});

// Excelダウンロード
downloadExcelButton.addEventListener("click", function () {
  if (csvData.length === 0) {
    alert("ダウンロードするデータがありません。");
    return;
  }

  // CSVデータからExcelのワークシートを作成
  const worksheet = XLSX.utils.aoa_to_sheet(csvData);

  // ワークブックを作成
  const workbook = XLSX.utils.book_new();

  // ワークシートを追加
  XLSX.utils.book_append_sheet(workbook, worksheet, "加工結果");

  // Excelファイルをダウンロード
  XLSX.writeFile(workbook, "processed.xlsx");
});

// 元に戻すボタン
undoButton.addEventListener("click", function () {
  if (previousCsvData === null) {
    return;
  }

  // 保存していたデータに戻す
  csvData = previousCsvData;

  // 保存データをクリア
  previousCsvData = null;

  // 表示を更新
  displayCSV(csvData);
  displayColumnCheckboxes();

  // 元に戻すボタンを無効化
  undoButton.disabled = true;

  // 加工結果メッセージをリセット
  clearOperationResults();
});
