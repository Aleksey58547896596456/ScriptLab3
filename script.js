function makeRequest(url, callback) {
    console.log(`Запрос к: ${url}`);
    
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    
    xhr.onload = function() {
        if (xhr.status === 200) {
            console.log(`Успешный запрос: ${url}`);
            const data = JSON.parse(xhr.responseText);
            callback(null, data);
        } else {
            console.error(`Ошибка запроса: ${url} - статус ${xhr.status}`);
            callback(new Error(`Ошибка HTTP: ${xhr.status}`), null);
        }
    };
    
    xhr.onerror = function() {
        console.error(`Сетевая ошибка: ${url}`);
        callback(new Error('Сетевая ошибка'), null);
    };
    
    xhr.ontimeout = function() {
        console.error(`Таймаут: ${url}`);
        callback(new Error('Таймаут запроса'), null);
    };
    
    xhr.timeout = 10000;
    xhr.send();
}

function makePromiseRequest(url) {
    return new Promise((resolve, reject) => {
        makeRequest(url, (error, data) => {
            if (error) {
                reject(error);
            } else {
                resolve(data);
            }
        });
    });
}

function getPostsSortedByTitleLength(callback) {
    makeRequest('https://jsonplaceholder.typicode.com/posts', (error, posts) => {
        if (error) {
            return callback(error, null);
        }
        
        const sortedPosts = posts.sort((a, b) => {
            return b.title.length - a.title.length;
        });
        
        callback(null, sortedPosts);
    });
}

function getCommentsSortedByAuthor(callback) {
    makeRequest('https://jsonplaceholder.typicode.com/comments', (error, comments) => {
        if (error) {
            return callback(error, null);
        }
        
        const sortedComments = comments.sort((a, b) => {
            return a.name.localeCompare(b.name);
        });
        
        callback(null, sortedComments);
    });
}

function getUsersWithSelectedFields() {
    return makePromiseRequest('https://jsonplaceholder.typicode.com/users')
        .then(users => {
            const filteredUsers = users.map(user => ({
                id: user.id,
                name: user.name,
                username: user.username,
                email: user.email,
                phone: user.phone
            }));
            
            return filteredUsers;
        });
}

function getIncompleteTodos() {
    return makePromiseRequest('https://jsonplaceholder.typicode.com/todos')
        .then(todos => {
            const incompleteTodos = todos.filter(todo => !todo.completed);
            return incompleteTodos;
        });
}

async function getPostsSortedByTitleLengthAsync() {
    try {
        const posts = await makePromiseRequest('https://jsonplaceholder.typicode.com/posts');
        return posts.sort((a, b) => b.title.length - a.title.length);
    } catch (error) {
        throw error;
    }
}

async function getCommentsSortedByAuthorAsync() {
    try {
        const comments = await makePromiseRequest('https://jsonplaceholder.typicode.com/comments');
        return comments.sort((a, b) => a.name.localeCompare(b.name));
    } catch (error) {
        throw error;
    }
}

async function getUsersWithSelectedFieldsAsync() {
    try {
        const users = await makePromiseRequest('https://jsonplaceholder.typicode.com/users');
        return users.map(user => ({
            id: user.id,
            name: user.name,
            username: user.username,
            email: user.email,
            phone: user.phone
        }));
    } catch (error) {
        throw error;
    }
}

async function getIncompleteTodosAsync() {
    try {
        const todos = await makePromiseRequest('https://jsonplaceholder.typicode.com/todos');
        return todos.filter(todo => !todo.completed);
    } catch (error) {
        throw error;
    }
}

async function executeAllOperations() {
    console.log('Запуск всех операций с помощью async/await...');
    
    try {
        const results = await Promise.all([
            getPostsSortedByTitleLengthAsync(),
            getCommentsSortedByAuthorAsync(),
            getUsersWithSelectedFieldsAsync(),
            getIncompleteTodosAsync()
        ]);
        
        const [posts, comments, users, todos] = results;
        
        console.log('Все операции завершены успешно!');
        console.log(`Результаты: ${posts.length} posts, ${comments.length} comments, ${users.length} users, ${todos.length} todos`);
        
        return {
            posts: posts,
            comments: comments,
            users: users,
            todos: todos,
            summary: {
                postsCount: posts.length,
                commentsCount: comments.length,
                usersCount: users.length,
                todosCount: todos.length
            }
        };
        
    } catch (error) {
        console.error('Ошибка при выполнении всех операций:', error);
        throw error;
    }
}

function displayResult(elementId, title, data, isError = false) {
    const element = document.getElementById(elementId);
    const timestamp = new Date().toLocaleTimeString();
    
    const statusClass = isError ? 'error' : 'success';
    const statusIcon = isError ? '❌' : '✅';
    const statusText = isError ? 'Ошибка' : 'Успех';
    
    const resultHTML = `
        <div class="result-box">
            <h3>${statusIcon} ${title} <small>(${timestamp})</small></h3>
            <p class="${statusClass}"><strong>Статус:</strong> ${statusText}</p>
            ${data.message ? `<p><strong>Сообщение:</strong> ${data.message}</p>` : ''}
            ${data.error ? `<p><strong>Ошибка:</strong> ${data.error}</p>` : ''}
            ${data.summary ? `<p><strong>Статистика:</strong> ${JSON.stringify(data.summary)}</p>` : ''}
            ${data.data ? `
                <p><strong>Данные (первые 3 элемента):</strong></p>
                <pre>${JSON.stringify(data.data.slice(0, 3), null, 2)}</pre>
            ` : ''}
            ${data.sample ? `
                <p><strong>Пример данных:</strong></p>
                <pre>${JSON.stringify(data.sample, null, 2)}</pre>
            ` : ''}
        </div>
    `;
    
    element.innerHTML = resultHTML + element.innerHTML;
}

function showLoading(elementId, message) {
    const element = document.getElementById(elementId);
    element.innerHTML = `
        <div class="result-box">
            <p class="loading">⏳ ${message}</p>
        </div>
    `;
}

function testPostsCallback() {
    showLoading('callback-results', 'Получаем posts и сортируем по длине title...');
    
    getPostsSortedByTitleLength((error, posts) => {
        if (error) {
            displayResult('callback-results', '/posts - сортировка по title', {
                error: error.message
            }, true);
        } else {
            displayResult('callback-results', '/posts - сортировка по title', {
                message: `Получено ${posts.length} записей, отсортированных по убыванию длины title`,
                summary: { total: posts.length },
                data: posts,
                sample: {
                    longestTitle: posts[0]?.title,
                    shortestTitle: posts[posts.length - 1]?.title
                }
            });
        }
    });
}

function testCommentsCallback() {
    showLoading('callback-results', 'Получаем comments и сортируем по автору...');
    
    getCommentsSortedByAuthor((error, comments) => {
        if (error) {
            displayResult('callback-results', '/comments - сортировка по автору', {
                error: error.message
            }, true);
        } else {
            displayResult('callback-results', '/comments - сортировка по автору', {
                message: `Получено ${comments.length} комментариев, отсортированных по имени автора`,
                summary: { total: comments.length },
                data: comments,
                sample: {
                    firstAuthor: comments[0]?.name,
                    lastAuthor: comments[comments.length - 1]?.name
                }
            });
        }
    });
}

async function testUsersPromise() {
    showLoading('promise-results', 'Получаем users и фильтруем поля...');
    
    try {
        const users = await getUsersWithSelectedFields();
        displayResult('promise-results', '/users - выбранные поля', {
            message: `Получено ${users.length} пользователей с выбранными полями`,
            summary: { total: users.length, fields: ['id', 'name', 'username', 'email', 'phone'] },
            data: users
        });
    } catch (error) {
        displayResult('promise-results', '/users - выбранные поля', {
            error: error.message
        }, true);
    }
}

async function testTodosPromise() {
    showLoading('promise-results', 'Получаем todos и фильтруем по completed...');
    
    try {
        const todos = await getIncompleteTodos();
        displayResult('promise-results', '/todos - незавершенные задачи', {
            message: `Найдено ${todos.length} незавершенных задач (completed: false)`,
            summary: { total: todos.length },
            data: todos
        });
    } catch (error) {
        displayResult('promise-results', '/todos - незавершенные задачи', {
            error: error.message
        }, true);
    }
}

async function testAllAsync() {
    showLoading('async-results', 'Выполняем ВСЕ операции одновременно...');
    
    try {
        const results = await executeAllOperations();
        displayResult('async-results', 'Все операции async/await', {
            message: 'Все 4 операции выполнены успешно!',
            summary: results.summary,
            sample: {
                firstPost: results.posts[0],
                firstComment: results.comments[0],
                firstUser: results.users[0],
                firstTodo: results.todos[0]
            }
        });
    } catch (error) {
        displayResult('async-results', 'Все операции async/await', {
            error: error.message
        }, true);
    }
}

async function testIndividualAsync() {
    showLoading('async-results', 'Выполняем операции по отдельности...');
    
    try {
        const [posts, comments, users, todos] = await Promise.all([
            getPostsSortedByTitleLengthAsync(),
            getCommentsSortedByAuthorAsync(),
            getUsersWithSelectedFieldsAsync(),
            getIncompleteTodosAsync()
        ]);
        
        displayResult('async-results', 'Отдельные операции async/await', {
            message: 'Все операции выполнены по отдельности',
            summary: {
                posts: posts.length,
                comments: comments.length,
                users: users.length,
                todos: todos.length
            },
            sample: {
                posts: 'Сортировка по длине title - выполнена',
                comments: 'Сортировка по автору - выполнена',
                users: 'Фильтрация полей - выполнена',
                todos: 'Фильтрация по completed - выполнена'
            }
        });
    } catch (error) {
        displayResult('async-results', 'Отдельные операции async/await', {
            error: error.message
        }, true);
    }
}

async function runFullTest() {
    showLoading('full-test-results', 'Запускаем полное тестирование всех функций...');
    
    const testResults = [];
    
    try {
        await new Promise((resolve, reject) => {
            getPostsSortedByTitleLength((error, posts) => {
                if (error) reject(error);
                else {
                    testResults.push('✅ Коллбэки: /posts - УСПЕХ');
                    resolve();
                }
            });
        });
    } catch (error) {
        testResults.push(`❌ Коллбэки: /posts - ОШИБКА: ${error.message}`);
    }
    
    try {
        const users = await getUsersWithSelectedFields();
        testResults.push('✅ Промисы: /users - УСПЕХ');
    } catch (error) {
        testResults.push(`❌ Промисы: /users - ОШИБКА: ${error.message}`);
    }
    
    try {
        const results = await executeAllOperations();
        testResults.push('✅ Async/await: Все операции - УСПЕХ');
    } catch (error) {
        testResults.push(`❌ Async/await: Все операции - ОШИБКА: ${error.message}`);
    }
    
    displayResult('full-test-results', 'Полное тестирование', {
        message: 'Тестирование завершено',
        summary: {
            totalTests: testResults.length,
            successful: testResults.filter(r => r.includes('✅')).length,
            failed: testResults.filter(r => r.includes('❌')).length
        },
        data: testResults
    });
}

function clearAll() {
    document.getElementById('callback-results').innerHTML = '';
    document.getElementById('promise-results').innerHTML = '';
    document.getElementById('async-results').innerHTML = '';
    document.getElementById('full-test-results').innerHTML = '';
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('Приложение загружено!');
    
    setTimeout(() => {
        displayResult('full-test-results', 'Авто-тест', {
            message: 'Приложение готово к работе! Нажмите любую кнопку для тестирования.',
            summary: { status: 'Готов' }
        });
    }, 1000);
});