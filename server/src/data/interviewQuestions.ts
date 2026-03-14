export interface InterviewQuestion {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  examples: Array<{
    input: string;
    output: string;
    explanation?: string;
  }>;
  constraints?: string[];
  starterCode?: {
    [key: string]: string;
  };
  hints?: string[];
  progressiveHints?: Array<{
    level: 'nudge' | 'approach' | 'pseudocode';
    content: string;
  }>;
  solutionOutline?: string;
  referenceSolutions?: {
    [key: string]: string;
  };
  // New fields for enhanced features
  tags?: string[]; // e.g., ['arrays', 'hash-table', 'two-pointers']
  topics?: string[]; // e.g., ['arrays', 'hash-table']
  companies?: string[]; // e.g., ['Google', 'Amazon', 'Facebook']
  estimatedTime?: number; // in minutes
  frequency?: number; // 1-5 scale
  testCases?: Array<{
    input: string;
    expectedOutput: string;
    description?: string;
  }>;
}

export const QUESTIONS: InterviewQuestion[] = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.`,
    difficulty: 'easy',
    examples: [
      {
        input: 'nums = [2,7,11,15], target = 9',
        output: '[0,1]',
        explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].',
      },
      {
        input: 'nums = [3,2,4], target = 6',
        output: '[1,2]',
      },
    ],
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.',
    ],
    starterCode: {
      javascript: `function twoSum(nums, target) {
    // Your code here
}

// Test case
console.log(twoSum([2,7,11,15], 9)); // Should output [0, 1]`,
      python: `def twoSum(nums, target):
    # Your code here
    pass

# Test case
print(twoSum([2,7,11,15], 9))  # Should output [0, 1]`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    // Your code here
}

int main() {
    vector<int> nums = {2,7,11,15};
    int target = 9;
    vector<int> result = twoSum(nums, target);
    cout << "[" << result[0] << "," << result[1] << "]" << endl;
    return 0;
}`,
    },
    hints: [
      'Use a hash map to remember numbers you have already seen and their indices.',
      'Before inserting the current number, check if target - current exists in the map.',
    ],
    progressiveHints: [
      {
        level: 'nudge',
        content: 'Think about what data structure allows O(1) lookup time.',
      },
      {
        level: 'approach',
        content: 'Use a hash map to store each number and its index as you iterate. For each number, check if its complement (target - current) exists in the map.',
      },
      {
        level: 'pseudocode',
        content: `map = {}
for i, num in enumerate(nums):
    complement = target - num
    if complement in map:
        return [map[complement], i]
    map[num] = i
return []`,
      },
    ],
    solutionOutline: `Iterate through the array once while storing each value in a map.
For every number, compute its complement (target - num); if it already exists, return the two indices immediately.`,
    referenceSolutions: {
      javascript: `function twoSum(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (map.has(need)) {
      return [map.get(need), i];
    }
    map.set(nums[i], i);
  }
  return [];
}`,
    },
    tags: ['arrays', 'hash-table'],
    topics: ['arrays', 'hash-table'],
    companies: ['Google', 'Amazon', 'Facebook', 'Microsoft', 'Apple'],
    estimatedTime: 15,
    frequency: 5,
    testCases: [
      {
        input: 'nums = [2,7,11,15], target = 9',
        expectedOutput: '[0,1]',
        description: 'Basic case with two numbers',
      },
      {
        input: 'nums = [3,2,4], target = 6',
        expectedOutput: '[1,2]',
        description: 'Numbers not at start',
      },
      {
        input: 'nums = [3,3], target = 6',
        expectedOutput: '[0,1]',
        description: 'Duplicate numbers',
      },
    ],
  },
  {
    id: 'reverse-string',
    title: 'Reverse String',
    description: `Write a function that reverses a string. The input string is given as an array of characters s.

You must do this by modifying the input array in-place with O(1) extra memory.`,
    difficulty: 'easy',
    examples: [
      {
        input: 's = ["h","e","l","l","o"]',
        output: '["o","l","l","e","h"]',
      },
      {
        input: 's = ["H","a","n","n","a","h"]',
        output: '["h","a","n","n","a","H"]',
      },
    ],
    constraints: ['1 <= s.length <= 10^5', 's[i] is a printable ascii character.'],
    starterCode: {
      javascript: `function reverseString(s) {
    // Your code here
}

// Test case
let s = ["h","e","l","l","o"];
reverseString(s);
console.log(s); // Should output ["o","l","l","e","h"]`,
      python: `def reverseString(s):
    # Your code here
    pass

# Test case
s = ["h","e","l","l","o"]
reverseString(s)
print(s)  # Should output ["o","l","l","e","h"]`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

void reverseString(vector<char>& s) {
    // Your code here
}

int main() {
    vector<char> s = {'h','e','l','l','o'};
    reverseString(s);
    for(char c : s) cout << c;
    cout << endl;
    return 0;
}`,
    },
    hints: [
      'Use two pointers (start and end) and swap characters while moving toward the middle.',
      'In-place reversal only needs constant extra memory; avoid creating a new array.',
    ],
    progressiveHints: [
      {
        level: 'nudge',
        content: 'You can swap elements at two positions without needing extra space.',
      },
      {
        level: 'approach',
        content: 'Use two pointers starting from both ends. Swap the characters at these positions, then move the pointers toward the center until they meet.',
      },
      {
        level: 'pseudocode',
        content: `left = 0
right = len(s) - 1
while left < right:
    swap(s[left], s[right])
    left++
    right--`,
      },
    ],
    solutionOutline: `Maintain left and right pointers at the ends of the array, swap characters,
and continue until the pointers cross. This reverses the array in-place.`,
    tags: ['two-pointers', 'string'],
    topics: ['two-pointers', 'string'],
    companies: ['Amazon', 'Microsoft', 'Uber'],
    estimatedTime: 10,
    frequency: 4,
    testCases: [
      {
        input: 's = ["h","e","l","l","o"]',
        expectedOutput: '["o","l","l","e","h"]',
        description: 'Standard reversal',
      },
      {
        input: 's = ["H","a","n","n","a","h"]',
        expectedOutput: '["h","a","n","n","a","H"]',
        description: 'Mixed case',
      },
    ],
    referenceSolutions: {
      javascript: `function reverseString(s) {
  let left = 0;
  let right = s.length - 1;
  while (left < right) {
    [s[left], s[right]] = [s[right], s[left]];
    left++;
    right--;
  }
}`,
    },
  },
  {
    id: 'valid-palindrome',
    title: 'Valid Palindrome',
    description: `A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers.

Given a string s, return true if it is a palindrome, or false otherwise.`,
    difficulty: 'easy',
    examples: [
      {
        input: 's = "A man, a plan, a canal: Panama"',
        output: 'true',
        explanation: '"amanaplanacanalpanama" is a palindrome.',
      },
      {
        input: 's = "race a car"',
        output: 'false',
        explanation: '"raceacar" is not a palindrome.',
      },
    ],
    constraints: ['1 <= s.length <= 2 * 10^5', 's consists only of printable ASCII characters.'],
    starterCode: {
      javascript: `function isPalindrome(s) {
    // Your code here
}

// Test case
console.log(isPalindrome("A man, a plan, a canal: Panama")); // Should output true`,
      python: `def isPalindrome(s):
    # Your code here
    pass

# Test case
print(isPalindrome("A man, a plan, a canal: Panama"))  # Should output True`,
      cpp: `#include <iostream>
#include <string>
using namespace std;

bool isPalindrome(string s) {
    // Your code here
}

int main() {
    cout << isPalindrome("A man, a plan, a canal: Panama") << endl;
    return 0;
}`,
    },
    hints: [
      'Normalize the string by removing non-alphanumeric characters and lowercasing the rest.',
      'Use two pointers from both ends to compare characters until they cross.',
    ],
    progressiveHints: [
      {
        level: 'nudge',
        content: 'You need to compare characters, but first clean the string.',
      },
      {
        level: 'approach',
        content: 'First, filter out non-alphanumeric characters and convert to lowercase. Then use two pointers from both ends to compare characters.',
      },
      {
        level: 'pseudocode',
        content: `cleaned = filter(alphanumeric, lowercase(s))
left = 0
right = len(cleaned) - 1
while left < right:
    if cleaned[left] != cleaned[right]:
        return false
    left++
    right--
return true`,
      },
    ],
    tags: ['two-pointers', 'string'],
    topics: ['two-pointers', 'string'],
    companies: ['Facebook', 'Microsoft', 'Amazon'],
    estimatedTime: 15,
    frequency: 4,
    referenceSolutions: {
      javascript: `function isPalindrome(s) {
  const filtered = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  let left = 0;
  let right = filtered.length - 1;
  while (left < right) {
    if (filtered[left] !== filtered[right]) return false;
    left++;
    right--;
  }
  return true;
}`,
    },
  },
  {
    id: 'longest-substring',
    title: 'Longest Substring Without Repeating Characters',
    description: `Given a string s, find the length of the longest substring without repeating characters.`,
    difficulty: 'medium',
    examples: [
      {
        input: 's = "abcabcbb"',
        output: '3',
        explanation: 'The answer is "abc", with the length of 3.',
      },
      {
        input: 's = "bbbbb"',
        output: '1',
        explanation: 'The answer is "b", with the length of 1.',
      },
    ],
    constraints: ['0 <= s.length <= 5 * 10^4', 's consists of English letters, digits, symbols and spaces.'],
    starterCode: {
      javascript: `function lengthOfLongestSubstring(s) {
    // Your code here
}

// Test case
console.log(lengthOfLongestSubstring("abcabcbb")); // Should output 3`,
      python: `def lengthOfLongestSubstring(s):
    # Your code here
    pass

# Test case
print(lengthOfLongestSubstring("abcabcbb"))  # Should output 3`,
      cpp: `#include <iostream>
#include <string>
using namespace std;

int lengthOfLongestSubstring(string s) {
    // Your code here
}

int main() {
    cout << lengthOfLongestSubstring("abcabcbb") << endl;
    return 0;
}`,
    },
    hints: [
      'Use a sliding window to keep track of the current substring without duplicates.',
      'When you encounter a repeated character, move the left boundary past its previous index.',
    ],
    progressiveHints: [
      {
        level: 'nudge',
        content: 'You need to track which characters you have seen and where.',
      },
      {
        level: 'approach',
        content: 'Use a sliding window with a hash map storing the last index of each character. When you see a duplicate, move the left pointer past its last occurrence.',
      },
      {
        level: 'pseudocode',
        content: `map = {}  // char -> last index
left = 0
maxLen = 0
for right in range(len(s)):
    if s[right] in map and map[s[right]] >= left:
        left = map[s[right]] + 1
    map[s[right]] = right
    maxLen = max(maxLen, right - left + 1)
return maxLen`,
      },
    ],
    tags: ['sliding-window', 'hash-table', 'string'],
    topics: ['sliding-window', 'hash-table'],
    companies: ['Amazon', 'Facebook', 'Google', 'Microsoft'],
    estimatedTime: 20,
    frequency: 5,
    referenceSolutions: {
      javascript: `function lengthOfLongestSubstring(s) {
  const map = new Map();
  let left = 0;
  let maxLen = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (map.has(ch) && map.get(ch) >= left) {
      left = map.get(ch) + 1;
    }
    map.set(ch, right);
    maxLen = Math.max(maxLen, right - left + 1);
  }
  return maxLen;
}`,
    },
  },
  {
    id: 'binary-search',
    title: 'Binary Search',
    description: `Given an array of integers nums which is sorted in ascending order, and an integer target, write a function to search target in nums. If target exists, then return its index. Otherwise, return -1.

You must write an algorithm with O(log n) runtime complexity.`,
    difficulty: 'easy',
    examples: [
      {
        input: 'nums = [-1,0,3,5,9,12], target = 9',
        output: '4',
        explanation: '9 exists in nums and its index is 4',
      },
      {
        input: 'nums = [-1,0,3,5,9,12], target = 2',
        output: '-1',
        explanation: '2 does not exist in nums so return -1',
      },
    ],
    constraints: [
      '1 <= nums.length <= 10^4',
      '-10^4 < nums[i], target < 10^4',
      'All the integers in nums are unique.',
      'nums is sorted in ascending order.',
    ],
    starterCode: {
      javascript: `function search(nums, target) {
    // Your code here
}

// Test case
console.log(search([-1,0,3,5,9,12], 9)); // Should output 4`,
      python: `def search(nums, target):
    # Your code here
    pass

# Test case
print(search([-1,0,3,5,9,12], 9))  # Should output 4`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

int search(vector<int>& nums, int target) {
    // Your code here
}

int main() {
    vector<int> nums = {-1,0,3,5,9,12};
    cout << search(nums, 9) << endl;
    return 0;
}`,
    },
    hints: [
      'Keep two pointers (low and high) and repeatedly check the middle element.',
      'Adjust the search bounds depending on whether nums[mid] is smaller or larger than target.',
    ],
    progressiveHints: [
      {
        level: 'nudge',
        content: 'Since the array is sorted, you can eliminate half the search space each time.',
      },
      {
        level: 'approach',
        content: 'Use binary search: maintain left and right pointers. Compare the middle element with target, then eliminate half the array based on the comparison.',
      },
      {
        level: 'pseudocode',
        content: `left = 0
right = len(nums) - 1
while left <= right:
    mid = (left + right) // 2
    if nums[mid] == target:
        return mid
    elif nums[mid] < target:
        left = mid + 1
    else:
        right = mid - 1
return -1`,
      },
    ],
    tags: ['binary-search', 'array'],
    topics: ['binary-search'],
    companies: ['Amazon', 'Facebook', 'Google', 'Microsoft'],
    estimatedTime: 10,
    frequency: 5,
    referenceSolutions: {
      javascript: `function search(nums, target) {
  let left = 0;
  let right = nums.length - 1;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }
  return -1;
}`,
    },
  },
  {
    id: 'contains-duplicate',
    title: 'Contains Duplicate',
    description: `Given an integer array nums, return true if any value appears at least twice in the array, and return false if every element is distinct.`,
    difficulty: 'easy',
    examples: [
      {
        input: 'nums = [1,2,3,1]',
        output: 'true',
      },
      {
        input: 'nums = [1,2,3,4]',
        output: 'false',
      },
    ],
    constraints: ['1 <= nums.length <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    starterCode: {
      javascript: `function containsDuplicate(nums) {
    // Your code here
}

console.log(containsDuplicate([1,2,3,1]));`,
      python: `def containsDuplicate(nums):
    # Your code here
    pass

print(containsDuplicate([1,2,3,1]))`,
      cpp: `#include <iostream>
#include <vector>
#include <unordered_set>
using namespace std;

bool containsDuplicate(vector<int>& nums) {
    // Your code here
}

int main() {
    vector<int> nums = {1,2,3,1};
    cout << containsDuplicate(nums) << endl;
    return 0;
}`,
    },
    hints: [
      'Insert numbers into a set; if you see a value twice, you can return true immediately.',
      'Sorting the array also exposes duplicates, but using a set keeps the solution O(n).',
    ],
    progressiveHints: [
      {
        level: 'nudge',
        content: 'What data structure can quickly tell you if you have seen a number before?',
      },
      {
        level: 'approach',
        content: 'Use a hash set to track numbers you have seen. If a number is already in the set, return true. Otherwise, add it to the set.',
      },
      {
        level: 'pseudocode',
        content: `seen = set()
for num in nums:
    if num in seen:
        return true
    seen.add(num)
return false`,
      },
    ],
    tags: ['array', 'hash-table'],
    topics: ['hash-table'],
    companies: ['Amazon', 'Microsoft', 'Adobe'],
    estimatedTime: 5,
    frequency: 4,
    referenceSolutions: {
      javascript: `function containsDuplicate(nums) {
  const seen = new Set();
  for (const num of nums) {
    if (seen.has(num)) return true;
    seen.add(num);
  }
  return false;
}`,
    },
  },
  {
    id: 'maximum-subarray',
    title: 'Maximum Subarray',
    description: `Given an integer array nums, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.`,
    difficulty: 'medium',
    examples: [
      {
        input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]',
        output: '6',
        explanation: '[4,-1,2,1] has the largest sum = 6.',
      },
    ],
    constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    starterCode: {
      javascript: `function maxSubArray(nums) {
    // Your code here
}

console.log(maxSubArray([-2,1,-3,4,-1,2,1,-5,4]));`,
      python: `def maxSubArray(nums):
    # Your code here
    pass

print(maxSubArray([-2,1,-3,4,-1,2,1,-5,4]))`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

int maxSubArray(vector<int>& nums) {
    // Your code here
}

int main() {
    vector<int> nums = {-2,1,-3,4,-1,2,1,-5,4};
    cout << maxSubArray(nums) << endl;
    return 0;
}`,
    },
    hints: [
      "Kadane's algorithm keeps a running sum and drops it to zero whenever it becomes negative.",
      'Track both the current best running sum and the global maximum as you scan.',
    ],
    progressiveHints: [
      {
        level: 'nudge',
        content: 'If your running sum becomes negative, should you keep it?',
      },
      {
        level: 'approach',
        content: "Use Kadane's algorithm: maintain a running sum. If it becomes negative, reset it to 0. Track the maximum sum seen so far.",
      },
      {
        level: 'pseudocode',
        content: `currentSum = nums[0]
maxSum = nums[0]
for i from 1 to len(nums):
    currentSum = max(nums[i], currentSum + nums[i])
    maxSum = max(maxSum, currentSum)
return maxSum`,
      },
    ],
    tags: ['array', 'dynamic-programming'],
    topics: ['dynamic-programming'],
    companies: ['Amazon', 'Microsoft', 'LinkedIn', 'Apple'],
    estimatedTime: 20,
    frequency: 5,
    referenceSolutions: {
      javascript: `function maxSubArray(nums) {
  let current = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    current = Math.max(nums[i], current + nums[i]);
    best = Math.max(best, current);
  }
  return best;
}`,
    },
  },
  {
    id: 'best-time-to-buy-sell',
    title: 'Best Time to Buy and Sell Stock',
    description: `You are given an array prices where prices[i] is the price of a given stock on the ith day. You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock. Return the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return 0.`,
    difficulty: 'easy',
    examples: [
      {
        input: 'prices = [7,1,5,3,6,4]',
        output: '5',
        explanation: 'Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6-1 = 5.',
      },
    ],
    constraints: ['1 <= prices.length <= 10^5', '0 <= prices[i] <= 10^4'],
    starterCode: {
      javascript: `function maxProfit(prices) {
    // Your code here
}

console.log(maxProfit([7,1,5,3,6,4]));`,
      python: `def maxProfit(prices):
    # Your code here
    pass

print(maxProfit([7,1,5,3,6,4]))`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

int maxProfit(vector<int>& prices) {
    // Your code here
}

int main() {
    vector<int> prices = {7,1,5,3,6,4};
    cout << maxProfit(prices) << endl;
    return 0;
}`,
    },
    hints: [
      'Keep track of the minimum price seen so far while scanning left to right.',
      'At each day, compute profit = price - minPrice and update the best profit.',
    ],
    progressiveHints: [
      {
        level: 'nudge',
        content: 'You can only buy once and sell once. Track the minimum price you have seen.',
      },
      {
        level: 'approach',
        content: 'Iterate through prices, keeping track of the minimum price seen so far. At each day, calculate the profit if you sell today and update the maximum profit.',
      },
      {
        level: 'pseudocode',
        content: `minPrice = prices[0]
maxProfit = 0
for i from 1 to len(prices):
    maxProfit = max(maxProfit, prices[i] - minPrice)
    minPrice = min(minPrice, prices[i])
return maxProfit`,
      },
    ],
    tags: ['array', 'dynamic-programming'],
    topics: ['dynamic-programming'],
    companies: ['Amazon', 'Facebook', 'Microsoft', 'Goldman Sachs'],
    estimatedTime: 15,
    frequency: 5,
    referenceSolutions: {
      javascript: `function maxProfit(prices) {
  let minPrice = prices[0];
  let best = 0;
  for (let i = 1; i < prices.length; i++) {
    best = Math.max(best, prices[i] - minPrice);
    minPrice = Math.min(minPrice, prices[i]);
  }
  return best;
}`,
    },
  },
  {
    id: 'product-of-array',
    title: 'Product of Array Except Self',
    description: `Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i]. The product of any prefix or suffix of nums is guaranteed to fit in a 32-bit integer. You must write an algorithm that runs in O(n) time and without using the division operator.`,
    difficulty: 'medium',
    examples: [
      {
        input: 'nums = [1,2,3,4]',
        output: '[24,12,8,6]',
      },
    ],
    constraints: [
      '2 <= nums.length <= 10^5',
      '-30 <= nums[i] <= 30',
      'The product of any prefix or suffix of nums is guaranteed to fit in a 32-bit integer.',
    ],
    starterCode: {
      javascript: `function productExceptSelf(nums) {
    // Your code here
}

console.log(productExceptSelf([1,2,3,4]));`,
      python: `def productExceptSelf(nums):
    # Your code here
    pass

print(productExceptSelf([1,2,3,4]))`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

vector<int> productExceptSelf(vector<int>& nums) {
    // Your code here
}

int main() {
    vector<int> nums = {1,2,3,4};
    vector<int> result = productExceptSelf(nums);
    for(int n : result) cout << n << " ";
    return 0;
}`,
    },
    hints: [
      'Compute prefix products (product of everything to the left) and suffix products (to the right).',
      'You can reuse the result array to store prefix products, then multiply by a running suffix product.',
    ],
    progressiveHints: [
      {
        level: 'nudge',
        content: 'The product except self is: product of all left elements × product of all right elements.',
      },
      {
        level: 'approach',
        content: 'Two passes: first pass stores prefix products (left side), second pass multiplies by suffix products (right side) going backwards.',
      },
      {
        level: 'pseudocode',
        content: `result = [1] * len(nums)
prefix = 1
for i in range(len(nums)):
    result[i] = prefix
    prefix *= nums[i]
suffix = 1
for i in range(len(nums) - 1, -1, -1):
    result[i] *= suffix
    suffix *= nums[i]
return result`,
      },
    ],
    tags: ['array'],
    topics: ['array'],
    companies: ['Amazon', 'Facebook', 'Microsoft', 'Uber'],
    estimatedTime: 20,
    frequency: 4,
    referenceSolutions: {
      javascript: `function productExceptSelf(nums) {
  const result = new Array(nums.length).fill(1);
  let prefix = 1;
  for (let i = 0; i < nums.length; i++) {
    result[i] = prefix;
    prefix *= nums[i];
  }
  let suffix = 1;
  for (let i = nums.length - 1; i >= 0; i--) {
    result[i] *= suffix;
    suffix *= nums[i];
  }
  return result;
}`,
    },
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid. An input string is valid if: Open brackets must be closed by the same type of brackets. Open brackets must be closed in the correct order. Every close bracket has a corresponding open bracket of the same type.`,
    difficulty: 'easy',
    examples: [
      {
        input: 's = "()[]{}"',
        output: 'true',
      },
      {
        input: 's = "(]"',
        output: 'false',
      },
    ],
    constraints: ['1 <= s.length <= 10^4', 's consists of parentheses only \'()[]{}\'.'],
    starterCode: {
      javascript: `function isValid(s) {
    // Your code here
}

console.log(isValid("()[]{}"));`,
      python: `def isValid(s):
    # Your code here
    pass

print(isValid("()[]{}"))`,
      cpp: `#include <iostream>
#include <string>
#include <stack>
using namespace std;

bool isValid(string s) {
    // Your code here
}

int main() {
    cout << isValid("()[]{}") << endl;
    return 0;
}`,
    },
    hints: [
      'Use a stack to push opening brackets and pop when you see a matching closing bracket.',
      'Whenever you encounter a closing bracket, ensure the stack is not empty and the types match.',
    ],
    progressiveHints: [
      {
        level: 'nudge',
        content: 'You need to match opening and closing brackets. What data structure helps with matching?',
      },
      {
        level: 'approach',
        content: 'Use a stack. Push opening brackets. When you see a closing bracket, check if the stack top matches. If stack is empty at the end, it is valid.',
      },
      {
        level: 'pseudocode',
        content: `stack = []
pairs = {')': '(', ']': '[', '}': '{'}
for char in s:
    if char in pairs:
        if not stack or stack.pop() != pairs[char]:
            return false
    else:
        stack.append(char)
return len(stack) == 0`,
      },
    ],
    tags: ['stack', 'string'],
    topics: ['stack'],
    companies: ['Amazon', 'Facebook', 'Google', 'Microsoft'],
    estimatedTime: 15,
    frequency: 5,
    referenceSolutions: {
      javascript: `function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of s) {
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
    } else {
      if (stack.pop() !== pairs[ch]) return false;
    }
  }
  return stack.length === 0;
}`,
    },
  },
  // More Easy Problems
  {
    id: 'merge-sorted-arrays',
    title: 'Merge Sorted Array',
    description: `You are given two integer arrays nums1 and nums2, sorted in non-decreasing order, and two integers m and n, representing the number of elements in nums1 and nums2 respectively.

Merge nums2 into nums1 in non-decreasing order. The final sorted array should not be returned by the function, but instead be stored inside the array nums1. To accommodate this, nums1 has a length of m + n, where the first m elements denote the elements that should be merged, and the last n elements are set to 0 and should be ignored. nums2 has a length of n.`,
    difficulty: 'easy',
    examples: [
      {
        input: 'nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3',
        output: '[1,2,2,3,5,6]',
      },
    ],
    constraints: [
      'nums1.length == m + n',
      'nums2.length == n',
      '0 <= m, n <= 200',
      '1 <= m + n <= 200',
      '-10^9 <= nums1[i], nums2[j] <= 10^9',
    ],
    starterCode: {
      javascript: `function merge(nums1, m, nums2, n) {
    // Your code here
}

let nums1 = [1,2,3,0,0,0];
merge(nums1, 3, [2,5,6], 3);
console.log(nums1); // [1,2,2,3,5,6]`,
      python: `def merge(nums1, m, nums2, n):
    # Your code here
    pass

nums1 = [1,2,3,0,0,0]
merge(nums1, 3, [2,5,6], 3)
print(nums1)  # [1,2,2,3,5,6]`,
    },
    hints: [
      'Start from the end of both arrays to avoid overwriting elements.',
      'Compare elements from the end and place the larger one at the end of nums1.',
    ],
    tags: ['array', 'two-pointers'],
    topics: ['array', 'two-pointers'],
    companies: ['Microsoft', 'Amazon', 'Facebook'],
    estimatedTime: 15,
    frequency: 4,
    referenceSolutions: {
      javascript: `function merge(nums1, m, nums2, n) {
  let i = m - 1, j = n - 1, k = m + n - 1;
  while (j >= 0) {
    if (i >= 0 && nums1[i] > nums2[j]) {
      nums1[k--] = nums1[i--];
    } else {
      nums1[k--] = nums2[j--];
    }
  }
}`,
    },
  },
  {
    id: 'climbing-stairs',
    title: 'Climbing Stairs',
    description: `You are climbing a staircase. It takes n steps to reach the top.

Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?`,
    difficulty: 'easy',
    examples: [
      { input: 'n = 2', output: '2', explanation: 'Two ways: 1+1, or 2' },
      { input: 'n = 3', output: '3', explanation: 'Three ways: 1+1+1, 1+2, or 2+1' },
    ],
    constraints: ['1 <= n <= 45'],
    starterCode: {
      javascript: `function climbStairs(n) {
    // Your code here
}

console.log(climbStairs(3)); // 3`,
      python: `def climbStairs(n):
    # Your code here
    pass

print(climbStairs(3))  # 3`,
    },
    hints: [
      'This is a classic dynamic programming problem.',
      'Think about how many ways to reach step n: ways(n) = ways(n-1) + ways(n-2)',
    ],
    tags: ['dynamic-programming', 'math'],
    topics: ['dynamic-programming'],
    companies: ['Amazon', 'Google', 'Adobe'],
    estimatedTime: 10,
    frequency: 5,
    referenceSolutions: {
      javascript: `function climbStairs(n) {
  if (n <= 2) return n;
  let a = 1, b = 2;
  for (let i = 3; i <= n; i++) {
    [a, b] = [b, a + b];
  }
  return b;
}`,
    },
  },
  // More Medium Problems
  {
    id: 'group-anagrams',
    title: 'Group Anagrams',
    description: `Given an array of strings strs, group the anagrams together. You can return the answer in any order.

An Anagram is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.`,
    difficulty: 'medium',
    examples: [
      {
        input: 'strs = ["eat","tea","tan","ate","nat","bat"]',
        output: '[["bat"],["nat","tan"],["ate","eat","tea"]]',
      },
    ],
    constraints: ['1 <= strs.length <= 10^4', '0 <= strs[i].length <= 100', 'strs[i] consists of lowercase English letters.'],
    starterCode: {
      javascript: `function groupAnagrams(strs) {
    // Your code here
}

console.log(groupAnagrams(["eat","tea","tan","ate","nat","bat"]));`,
      python: `def groupAnagrams(strs):
    # Your code here
    pass

print(groupAnagrams(["eat","tea","tan","ate","nat","bat"]))`,
    },
    hints: [
      'Use a hash map where the key is the sorted string.',
      'Anagrams will have the same sorted string.',
    ],
    tags: ['hash-table', 'string', 'sorting'],
    topics: ['hash-table', 'string'],
    companies: ['Amazon', 'Facebook', 'Google', 'Microsoft'],
    estimatedTime: 20,
    frequency: 5,
    referenceSolutions: {
      javascript: `function groupAnagrams(strs) {
  const map = new Map();
  for (const str of strs) {
    const key = str.split('').sort().join('');
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(str);
  }
  return Array.from(map.values());
}`,
    },
  },
  {
    id: 'top-k-frequent',
    title: 'Top K Frequent Elements',
    description: `Given an integer array nums and an integer k, return the k most frequent elements. You may return the answer in any order.`,
    difficulty: 'medium',
    examples: [
      { input: 'nums = [1,1,1,2,2,3], k = 2', output: '[1,2]' },
      { input: 'nums = [1], k = 1', output: '[1]' },
    ],
    constraints: [
      '1 <= nums.length <= 10^5',
      '-10^4 <= nums[i] <= 10^4',
      'k is in the range [1, the number of unique elements in the array].',
    ],
    starterCode: {
      javascript: `function topKFrequent(nums, k) {
    // Your code here
}

console.log(topKFrequent([1,1,1,2,2,3], 2)); // [1,2]`,
      python: `def topKFrequent(nums, k):
    # Your code here
    pass

print(topKFrequent([1,1,1,2,2,3], 2))  # [1,2]`,
    },
    hints: [
      'Count frequencies using a hash map.',
      'Use a heap or sort by frequency to get top k.',
    ],
    tags: ['hash-table', 'heap', 'sorting'],
    topics: ['hash-table', 'heap'],
    companies: ['Amazon', 'Facebook', 'Google', 'Microsoft'],
    estimatedTime: 20,
    frequency: 4,
    referenceSolutions: {
      javascript: `function topKFrequent(nums, k) {
  const freq = new Map();
  for (const num of nums) {
    freq.set(num, (freq.get(num) || 0) + 1);
  }
  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([num]) => num);
}`,
    },
  },
  {
    id: 'three-sum',
    title: '3Sum',
    description: `Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0.

Notice that the solution set must not contain duplicate triplets.`,
    difficulty: 'medium',
    examples: [
      {
        input: 'nums = [-1,0,1,2,-1,-4]',
        output: '[[-1,-1,2],[-1,0,1]]',
      },
    ],
    constraints: [
      '3 <= nums.length <= 3000',
      '-10^5 <= nums[i] <= 10^5',
    ],
    starterCode: {
      javascript: `function threeSum(nums) {
    // Your code here
}

console.log(threeSum([-1,0,1,2,-1,-4]));`,
      python: `def threeSum(nums):
    # Your code here
    pass

print(threeSum([-1,0,1,2,-1,-4]))`,
    },
    hints: [
      'Sort the array first.',
      'Use two pointers after fixing one element.',
      'Skip duplicates to avoid duplicate triplets.',
    ],
    tags: ['array', 'two-pointers', 'sorting'],
    topics: ['array', 'two-pointers'],
    companies: ['Amazon', 'Facebook', 'Google', 'Microsoft'],
    estimatedTime: 25,
    frequency: 5,
    referenceSolutions: {
      javascript: `function threeSum(nums) {
  nums.sort((a, b) => a - b);
  const result = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let left = i + 1, right = nums.length - 1;
    while (left < right) {
      const sum = nums[i] + nums[left] + nums[right];
      if (sum === 0) {
        result.push([nums[i], nums[left], nums[right]]);
        while (left < right && nums[left] === nums[left + 1]) left++;
        while (left < right && nums[right] === nums[right - 1]) right--;
        left++;
        right--;
      } else if (sum < 0) left++;
      else right--;
    }
  }
  return result;
}`,
    },
  },
  {
    id: 'container-with-most-water',
    title: 'Container With Most Water',
    description: `You are given an integer array height of length n. There are n vertical lines drawn such that the two endpoints of the ith line are (i, 0) and (i, height[i]).

Find two lines that together with the x-axis form a container, such that the container contains the most water.

Return the maximum amount of water a container can store.`,
    difficulty: 'medium',
    examples: [
      {
        input: 'height = [1,8,6,2,5,4,8,3,7]',
        output: '49',
        explanation: 'The max area is between indices 1 and 8.',
      },
    ],
    constraints: [
      'n == height.length',
      '2 <= n <= 10^5',
      '0 <= height[i] <= 10^4',
    ],
    starterCode: {
      javascript: `function maxArea(height) {
    // Your code here
}

console.log(maxArea([1,8,6,2,5,4,8,3,7])); // 49`,
      python: `def maxArea(height):
    # Your code here
    pass

print(maxArea([1,8,6,2,5,4,8,3,7]))  # 49`,
    },
    hints: [
      'Use two pointers starting from both ends.',
      'Move the pointer with the smaller height.',
    ],
    tags: ['array', 'two-pointers', 'greedy'],
    topics: ['two-pointers', 'greedy'],
    companies: ['Amazon', 'Facebook', 'Google', 'Microsoft'],
    estimatedTime: 20,
    frequency: 4,
    referenceSolutions: {
      javascript: `function maxArea(height) {
  let left = 0, right = height.length - 1;
  let maxArea = 0;
  while (left < right) {
    const area = Math.min(height[left], height[right]) * (right - left);
    maxArea = Math.max(maxArea, area);
    if (height[left] < height[right]) left++;
    else right--;
  }
  return maxArea;
}`,
    },
  },
  // Hard Problems
  {
    id: 'merge-k-sorted-lists',
    title: 'Merge k Sorted Lists',
    description: `You are given an array of k linked-lists lists, each linked-list is sorted in ascending order.

Merge all the linked-lists into one sorted linked-list and return it.`,
    difficulty: 'hard',
    examples: [
      {
        input: 'lists = [[1,4,5],[1,3,4],[2,6]]',
        output: '[1,1,2,3,4,4,5,6]',
      },
    ],
    constraints: [
      'k == lists.length',
      '0 <= k <= 10^4',
      '0 <= lists[i].length <= 500',
      '-10^4 <= lists[i][j] <= 10^4',
    ],
    starterCode: {
      javascript: `function mergeKLists(lists) {
    // Your code here
}

// Note: This assumes lists are arrays for simplicity
// In real interview, lists would be ListNode objects`,
      python: `def mergeKLists(lists):
    # Your code here
    pass

# Note: This assumes lists are arrays for simplicity
# In real interview, lists would be ListNode objects`,
    },
    hints: [
      'Use a min-heap to always get the smallest element.',
      'Or merge lists two at a time (divide and conquer).',
    ],
    tags: ['linked-list', 'heap', 'divide-and-conquer'],
    topics: ['heap', 'divide-and-conquer'],
    companies: ['Amazon', 'Facebook', 'Google', 'Microsoft'],
    estimatedTime: 30,
    frequency: 4,
    referenceSolutions: {
      javascript: `function mergeKLists(lists) {
  // Simplified version for arrays
  const merged = [];
  const heap = [];
  lists.forEach((list, idx) => {
    if (list.length > 0) heap.push({ val: list[0], listIdx: idx, itemIdx: 0 });
  });
  heap.sort((a, b) => a.val - b.val);
  
  while (heap.length > 0) {
    const { val, listIdx, itemIdx } = heap.shift();
    merged.push(val);
    if (itemIdx + 1 < lists[listIdx].length) {
      heap.push({ val: lists[listIdx][itemIdx + 1], listIdx, itemIdx: itemIdx + 1 });
      heap.sort((a, b) => a.val - b.val);
    }
  }
  return merged;
}`,
    },
  },
  {
    id: 'trapping-rain-water',
    title: 'Trapping Rain Water',
    description: `Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.`,
    difficulty: 'hard',
    examples: [
      {
        input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]',
        output: '6',
        explanation: 'The above elevation map is represented by array [0,1,0,2,1,0,1,3,2,1,2,1]. In this case, 6 units of rain water are being trapped.',
      },
    ],
    constraints: [
      'n == height.length',
      '1 <= n <= 2 * 10^4',
      '0 <= height[i] <= 10^5',
    ],
    starterCode: {
      javascript: `function trap(height) {
    // Your code here
}

console.log(trap([0,1,0,2,1,0,1,3,2,1,2,1])); // 6`,
      python: `def trap(height):
    # Your code here
    pass

print(trap([0,1,0,2,1,0,1,3,2,1,2,1]))  # 6`,
    },
    hints: [
      'Use two pointers from both ends.',
      'Track the maximum height from left and right.',
      'Water trapped = min(leftMax, rightMax) - height[i]',
    ],
    tags: ['array', 'two-pointers', 'stack', 'dynamic-programming'],
    topics: ['two-pointers', 'dynamic-programming'],
    companies: ['Amazon', 'Facebook', 'Google', 'Microsoft'],
    estimatedTime: 30,
    frequency: 5,
    referenceSolutions: {
      javascript: `function trap(height) {
  let left = 0, right = height.length - 1;
  let leftMax = 0, rightMax = 0;
  let water = 0;
  
  while (left < right) {
    if (height[left] < height[right]) {
      if (height[left] >= leftMax) leftMax = height[left];
      else water += leftMax - height[left];
      left++;
    } else {
      if (height[right] >= rightMax) rightMax = height[right];
      else water += rightMax - height[right];
      right--;
    }
  }
  return water;
}`,
    },
  },
  {
    id: 'longest-palindromic-substring',
    title: 'Longest Palindromic Substring',
    description: `Given a string s, return the longest palindromic substring in s.`,
    difficulty: 'medium',
    examples: [
      { input: 's = "babad"', output: '"bab" or "aba"' },
      { input: 's = "cbbd"', output: '"bb"' },
    ],
    constraints: ['1 <= s.length <= 1000', 's consist of only digits and English letters.'],
    starterCode: {
      javascript: `function longestPalindrome(s) {
    // Your code here
}

console.log(longestPalindrome("babad")); // "bab" or "aba"`,
      python: `def longestPalindrome(s):
    # Your code here
    pass

print(longestPalindrome("babad"))  # "bab" or "aba"`,
    },
    hints: [
      'Expand around centers: each character and between characters can be a center.',
      'For each center, expand outward while characters match.',
    ],
    tags: ['string', 'dynamic-programming'],
    topics: ['string', 'dynamic-programming'],
    companies: ['Amazon', 'Facebook', 'Google', 'Microsoft'],
    estimatedTime: 25,
    frequency: 4,
    referenceSolutions: {
      javascript: `function longestPalindrome(s) {
  let start = 0, maxLen = 1;
  
  function expandAroundCenter(left, right) {
    while (left >= 0 && right < s.length && s[left] === s[right]) {
      left--;
      right++;
    }
    return right - left - 1;
  }
  
  for (let i = 0; i < s.length; i++) {
    const len1 = expandAroundCenter(i, i);
    const len2 = expandAroundCenter(i, i + 1);
    const len = Math.max(len1, len2);
    if (len > maxLen) {
      maxLen = len;
      start = i - Math.floor((len - 1) / 2);
    }
  }
  return s.substring(start, start + maxLen);
}`,
    },
  },
  {
    id: 'word-break',
    title: 'Word Break',
    description: `Given a string s and a dictionary of strings wordDict, return true if s can be segmented into a space-separated sequence of one or more dictionary words.

Note that the same word in the dictionary may be reused multiple times in the segmentation.`,
    difficulty: 'medium',
    examples: [
      {
        input: 's = "leetcode", wordDict = ["leet","code"]',
        output: 'true',
        explanation: 'Return true because "leetcode" can be segmented as "leet code".',
      },
    ],
    constraints: [
      '1 <= s.length <= 300',
      '1 <= wordDict.length <= 1000',
      '1 <= wordDict[i].length <= 20',
      's and wordDict[i] consist of only lowercase English letters.',
    ],
    starterCode: {
      javascript: `function wordBreak(s, wordDict) {
    // Your code here
}

console.log(wordBreak("leetcode", ["leet","code"])); // true`,
      python: `def wordBreak(s, wordDict):
    # Your code here
    pass

print(wordBreak("leetcode", ["leet","code"]))  # true`,
    },
    hints: [
      'Use dynamic programming: dp[i] = true if s[0:i] can be segmented.',
      'For each position, check if any word in dict matches the substring ending at that position.',
    ],
    tags: ['dynamic-programming', 'string'],
    topics: ['dynamic-programming', 'string'],
    companies: ['Amazon', 'Facebook', 'Google', 'Microsoft'],
    estimatedTime: 25,
    frequency: 4,
    referenceSolutions: {
      javascript: `function wordBreak(s, wordDict) {
  const dp = new Array(s.length + 1).fill(false);
  dp[0] = true;
  const wordSet = new Set(wordDict);
  
  for (let i = 1; i <= s.length; i++) {
    for (let j = 0; j < i; j++) {
      if (dp[j] && wordSet.has(s.substring(j, i))) {
        dp[i] = true;
        break;
      }
    }
  }
  return dp[s.length];
}`,
    },
  },
  {
    id: 'coin-change',
    title: 'Coin Change',
    description: `You are given an integer array coins representing coins of different denominations and an integer amount representing a total amount of money.

Return the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return -1.

You may assume that you have an infinite number of each kind of coin.`,
    difficulty: 'medium',
    examples: [
      { input: 'coins = [1,2,5], amount = 11', output: '3', explanation: '11 = 5 + 5 + 1' },
      { input: 'coins = [2], amount = 3', output: '-1' },
    ],
    constraints: [
      '1 <= coins.length <= 12',
      '1 <= coins[i] <= 2^31 - 1',
      '0 <= amount <= 10^4',
    ],
    starterCode: {
      javascript: `function coinChange(coins, amount) {
    // Your code here
}

console.log(coinChange([1,2,5], 11)); // 3`,
      python: `def coinChange(coins, amount):
    # Your code here
    pass

print(coinChange([1,2,5], 11))  # 3`,
    },
    hints: [
      'Use dynamic programming: dp[i] = minimum coins to make amount i.',
      'For each amount, try all coins and take the minimum.',
    ],
    tags: ['dynamic-programming', 'array'],
    topics: ['dynamic-programming'],
    companies: ['Amazon', 'Facebook', 'Google', 'Microsoft'],
    estimatedTime: 25,
    frequency: 5,
    referenceSolutions: {
      javascript: `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  
  for (let i = 1; i <= amount; i++) {
    for (const coin of coins) {
      if (i >= coin) {
        dp[i] = Math.min(dp[i], dp[i - coin] + 1);
      }
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
    },
  },
];

