# Smart Godown – Warehouse Intelligence

An interactive, responsive web application that demonstrates four approaches to the **0/1 Knapsack Problem** using a warehouse inventory example.

## Run the project
1. Extract the ZIP file.
2. Open the `smart_godown_warehouse_intelligence` folder in VS Code.
3. Open `index.html` directly in a browser, or use the VS Code Live Server extension.
4. Enter warehouse capacity and product details, then select **Run all algorithms**.

No backend, API key, package installation, or model download is required. The algorithms execute in the browser using JavaScript.

## Problem statement
A warehouse has a maximum storage capacity. Each product has a weight and a value. Select a subset of products such that:
- the total selected weight does not exceed capacity;
- each product is selected at most once;
- the total value is as large as possible.

This is the 0/1 Knapsack Problem.

## Four algorithm implementations

| Algorithm | Strategy | Time complexity | Space complexity | Optimal guarantee |
|---|---|---:|---:|---|
| Brute Force | Enumerates every subset | O(2^n) | O(n) auxiliary | Yes |
| Greedy | Sorts by value/weight ratio | O(n log n) | O(n) | No |
| Dynamic Programming | Builds a capacity/value table | O(nW) | O(nW) | Yes |
| Backtracking | Include/exclude search with pruning | O(2^n) worst case | O(n) recursion | Yes |

`n` is the number of products and `W` is the integer capacity. Dynamic programming is pseudo-polynomial because its running time depends on the numeric capacity.

## Input limits and validation
- 1 to 20 products.
- Capacity: integer from 1 to 10,000.
- Product names are required.
- Product weights and values must be positive whole numbers.
- All four algorithms receive the same validated input.

## Project files
- `index.html` – page structure and content.
- `style.css` – responsive black/white visual design, light/dark/system themes.
- `script.js` – input validation, algorithm implementations, result rendering and comparison.

  Collbarators
  Pramod Akshay

## Notes
- The Greedy method is a heuristic and may not return the optimal 0/1 Knapsack solution.
- Brute Force and Backtracking are exponential, so the interface limits the input to 20 products.
- The page uses Google Fonts and remote Unsplash warehouse photographs; internet access is needed for those external assets. The application logic itself works offline.
